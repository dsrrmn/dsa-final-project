package com.barangay.drrm.scraper;

import jakarta.annotation.PostConstruct;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.parser.Parser;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import javax.net.ssl.SSLContext;
import javax.net.ssl.SSLSocketFactory;
import javax.net.ssl.TrustManager;
import javax.net.ssl.X509TrustManager;
import java.security.cert.X509Certificate;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;

@Service
public class NewsScraperService {

    private static final Logger log = LoggerFactory.getLogger(NewsScraperService.class);
    private static final String USER_AGENT =
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
    private static final int TIMEOUT_MS = 8000;
    private static final SSLSocketFactory SSL_SOCKET_FACTORY = createTrustAllSocketFactory();

    private final ScraperProperties props;
    private final AtomicReference<List<NewsAdvisoryDto>> cache = new AtomicReference<>(List.of());

    public NewsScraperService(ScraperProperties props) {
        this.props = props;
    }

    public List<NewsAdvisoryDto> getCached() {
        return cache.get();
    }

    @PostConstruct
    @Scheduled(fixedRateString = "${drrm.scraper.refresh-interval-ms:900000}")
    public void refresh() {
        // Deduplicate by id using insertion-order map
        Map<String, NewsAdvisoryDto> seen = new LinkedHashMap<>();

        for (ScraperProperties.Source src : props.getSources()) {
            if (!src.isEnabled()) continue;
            try {
                List<NewsAdvisoryDto> items;
                if ("RSS".equalsIgnoreCase(src.getType())) {
                    items = fetchRss(src);
                } else if ("PAGE".equalsIgnoreCase(src.getType())) {
                    items = fetchPage(src);
                } else {
                    items = fetchHtml(src);
                }
                for (NewsAdvisoryDto item : items) {
                    seen.putIfAbsent(item.id(), item);
                }
            } catch (Exception e) {
                log.warn("Scrape failed for [{}]: {}", src.getName(), e.getMessage());
            }
        }

        List<NewsAdvisoryDto> fresh = List.copyOf(seen.values());
        // Keep old cache on total network loss (empty result with existing items)
        if (!fresh.isEmpty() || cache.get().isEmpty()) {
            cache.set(fresh);
            log.info("News cache updated: {} items", fresh.size());
        } else {
            log.info("Scrape returned 0 items; retaining {} cached items", cache.get().size());
        }
    }

    // --- RSS / Atom parser ---

    List<NewsAdvisoryDto> fetchRss(ScraperProperties.Source src) throws Exception {
        Document doc = Jsoup.connect(src.getUrl())
                .sslSocketFactory(SSL_SOCKET_FACTORY)
                .userAgent(USER_AGENT)
                .timeout(TIMEOUT_MS)
                .parser(Parser.xmlParser())
                .get();

        // Support both RSS <item> and Atom <entry>
        String itemTag = doc.select("item").isEmpty() ? "entry" : "item";
        List<NewsAdvisoryDto> results = new ArrayList<>();

        for (Element el : doc.select(itemTag)) {
            String title   = text(el, "title");
            String link    = coalesce(el.select("link").text(), el.select("link").attr("href"));
            String rawDesc = text(el, "description", "summary", "content");
            String summary = sanitizeAndTruncate(rawDesc);
            String rawDate = coalesce(
                    el.select("pubDate").text(),
                    el.select("published").text(),
                    el.select("updated").text()
            );
            String pubDate = toIso8601(rawDate);

            if (title.isBlank() || link.isBlank()) continue;
            if (title.toLowerCase(Locale.ROOT).contains("tropical cyclone")) {
                boolean hasActiveStorm = summary.toLowerCase(Locale.ROOT).matches(".*(signal|typhoon|bagyo|storm|gusts|winds).*");
                if (!hasActiveStorm) {
                    summary = "No Active Tropical Cyclone outside the Philippine Area of Responsibility";
                }
            }

            if (!matchesKeywords(title + " " + summary)) continue;

            results.add(new NewsAdvisoryDto(
                    NewsAdvisoryDto.makeId(link, title),
                    src.getName(), src.getCategory(), title, summary, link, pubDate
            ));
            if (results.size() >= props.getMaxItemsPerSource()) break;
        }
        return results;
    }

    // --- HTML parser ---

    List<NewsAdvisoryDto> fetchHtml(ScraperProperties.Source src) throws Exception {
        Document doc = Jsoup.connect(src.getUrl())
                .sslSocketFactory(SSL_SOCKET_FACTORY)
                .userAgent(USER_AGENT)
                .timeout(TIMEOUT_MS)
                .get();

        String selector = src.getLinkSelector() != null ? src.getLinkSelector() : "a[href]";
        List<NewsAdvisoryDto> results = new ArrayList<>();

        for (Element a : doc.select(selector)) {
            String title = a.text().trim();
            String link  = a.absUrl("href");
            if (title.isBlank() || link.isBlank()) continue;

            String summary = "";
            if (src.getSummarySelector() != null) {
                Element summaryEl = null;
                // Check if summary element exists within anchor's parent container
                if (a.parent() != null) {
                    summaryEl = a.parent().selectFirst(src.getSummarySelector());
                    if (summaryEl == null && a.parent().parent() != null) {
                        summaryEl = a.parent().parent().selectFirst(src.getSummarySelector());
                    }
                }
                if (summaryEl == null) {
                    summaryEl = doc.selectFirst(src.getSummarySelector());
                }
                if (summaryEl != null) summary = sanitizeAndTruncate(summaryEl.text());
            }

            if (summary.isBlank() && ("PHIVOLCS".equalsIgnoreCase(src.getName()) || "VOLCANO".equalsIgnoreCase(src.getCategory()))) {
                summary = fetchBulletinSnippet(link);
            }

            if (title.toLowerCase(Locale.ROOT).contains("tropical cyclone")) {
                boolean hasActiveStorm = summary.toLowerCase(Locale.ROOT).matches(".*(signal|typhoon|bagyo|storm|gusts|winds).*");
                if (!hasActiveStorm) {
                    summary = "No Active Tropical Cyclone outside the Philippine Area of Responsibility";
                }
            }

            if (!matchesKeywords(title + " " + summary)) continue;

            results.add(new NewsAdvisoryDto(
                    NewsAdvisoryDto.makeId(link, title),
                    src.getName(), src.getCategory(), title, summary, link,
                    Instant.now().toString()
            ));
            if (results.size() >= props.getMaxItemsPerSource()) break;
        }
        return results;
    }

    // --- PAGE parser: one item read from the page itself (e.g. PAGASA synopsis or cyclone advisory) ---

    List<NewsAdvisoryDto> fetchPage(ScraperProperties.Source src) throws Exception {
        Document doc = Jsoup.connect(src.getUrl())
                .sslSocketFactory(SSL_SOCKET_FACTORY)
                .userAgent(USER_AGENT)
                .timeout(TIMEOUT_MS)
                .get();
        return parsePage(doc, src);
    }

    /**
     * Turns a fetched page into one item: title from titleSelector (or the source name),
     * summary from summarySelector, publishedAt from the page's "Issued at" line when it has one.
     * Not filtered by keywords: the page is relevant by definition, and synopses such as
     * "Easterlies affecting the country." rarely contain a keyword.
     */
    List<NewsAdvisoryDto> parsePage(Document doc, ScraperProperties.Source src) {
        String summary = selectText(doc, src.getSummarySelector());
        String issuedLine = selectText(doc, src.getIssuedSelector());
        // The issued line can sit inside the summary element; keep only the advisory text
        if (!issuedLine.isBlank()) {
            summary = summary.replace(issuedLine, "").trim();
        }
        if (summary.isBlank()) {
            return List.of();
        }

        String title = selectText(doc, src.getTitleSelector());
        if (title.isBlank()) title = src.getName();

        String url = doc.location().isBlank() ? src.getUrl() : doc.location();
        return List.of(new NewsAdvisoryDto(
                // Include the summary so a new synopsis gets a new id
                NewsAdvisoryDto.makeId(url, title + summary),
                src.getName(), src.getCategory(), title, truncate(summary, 300), url,
                parseIssuedAt(issuedLine)
        ));
    }

    private static String selectText(Document doc, String selector) {
        if (selector == null || selector.isBlank()) return "";
        Element el = doc.selectFirst(selector);
        return el == null ? "" : el.text().replaceAll("\\s+", " ").trim();
    }

    private static String truncate(String text, int max) {
        return text.length() <= max ? text : text.substring(0, max - 1).trim() + "…";
    }

    private static final java.time.format.DateTimeFormatter PAGASA_ISSUED =
            new java.time.format.DateTimeFormatterBuilder()
                    .parseCaseInsensitive()
                    .appendPattern("h:mm a, d MMMM yyyy")
                    .toFormatter(Locale.ENGLISH);

    /** "Issued at: 4:00 AM, 08 December 2026" (Philippine time) → ISO 8601; now if missing or unreadable. */
    static String parseIssuedAt(String issuedLine) {
        String value = issuedLine == null ? "" : issuedLine.replaceFirst("(?i)^\\s*issued at:?\\s*", "").trim();
        try {
            return java.time.LocalDateTime.parse(value, PAGASA_ISSUED)
                    .atZone(java.time.ZoneId.of("Asia/Manila"))
                    .toInstant()
                    .toString();
        } catch (Exception e) {
            return Instant.now().toString();
        }
    }

    // --- helpers ---

    private boolean matchesKeywords(String text) {
        List<String> keywords = props.getKeywords();
        if (keywords == null || keywords.isEmpty()) return true;
        String lower = text.toLowerCase(Locale.ROOT);
        for (String kw : keywords) {
            if (lower.contains(kw.toLowerCase(Locale.ROOT))) return true;
        }
        return false;
    }

    private static String text(Element el, String... tags) {
        for (String tag : tags) {
            String v = el.select(tag).text().trim();
            if (!v.isBlank()) return v;
        }
        return "";
    }

    private static String coalesce(String... vals) {
        for (String v : vals) {
            if (v != null && !v.isBlank()) return v;
        }
        return "";
    }

    private static String sanitizeAndTruncate(String htmlOrText) {
        if (htmlOrText == null || htmlOrText.isBlank()) return "";
        // Strip HTML tags and unescape entities to get clean plain text
        String clean = Jsoup.parse(htmlOrText).text().trim();
        return clean.length() > 200 ? clean.substring(0, 200) : clean;
    }

    private static String toIso8601(String rawDate) {
        if (rawDate == null || rawDate.isBlank()) {
            return Instant.now().toString();
        }
        try {
            // Try standard RFC-1123 (used by RSS feeds)
            return java.time.format.DateTimeFormatter.ISO_INSTANT.format(
                    java.time.ZonedDateTime.parse(rawDate, java.time.format.DateTimeFormatter.RFC_1123_DATE_TIME).toInstant()
            );
        } catch (Exception ignored) {
            try {
                // Try ISO-8601 directly
                return Instant.parse(rawDate).toString();
            } catch (Exception fallback) {
                return Instant.now().toString();
            }
        }
    }

    private String fetchBulletinSnippet(String bulletinUrl) {
        try {
            Document detailDoc = Jsoup.connect(bulletinUrl)
                    .sslSocketFactory(SSL_SOCKET_FACTORY)
                    .userAgent("Mozilla/5.0 (Barangay-DRRM-Dashboard/1.0)")
                    .timeout(TIMEOUT_MS)
                    .get();

            String readable = summarizeBulletin(detailDoc);
            if (!readable.isBlank()) return readable;

            // Layout changed: fall back to the raw text after "ALERT LEVEL"
            String text = detailDoc.body().text().replaceAll("\\s+", " ").trim();
            int start = text.indexOf("ALERT LEVEL");
            if (start == -1) start = text.indexOf("Summary of 24Hr Observation");
            if (start != -1) {
                String slice = text.substring(start);
                return slice.length() > 200 ? slice.substring(0, 197) + "..." : slice;
            }
        } catch (Exception ignored) {
        }
        return "Official DOST-PHIVOLCS 24-hour volcano monitoring bulletin.";
    }

    /**
     * Builds a one-sentence summary from a PHIVOLCS volcano bulletin page, e.g.
     * "Alert Level 3 (Intensified Unrest / Magmatic Unrest): 20 volcanic earthquakes and
     * 2049 tonnes/day of sulfur dioxide." Returns "" when the alert level cannot be found.
     */
    static String summarizeBulletin(Document bulletin) {
        Element level = bulletin.selectFirst(".circle");
        if (level == null || level.text().isBlank()) return "";

        StringBuilder summary = new StringBuilder("Alert Level ").append(level.text().trim());
        Element status = bulletin.selectFirst(".txt-status");
        if (status != null && !status.text().isBlank()) {
            summary.append(' ').append(status.text().trim());
        }

        List<String> readings = new ArrayList<>();
        Element quakes = bulletin.selectFirst(".txt-no-eq");
        if (quakes != null && !quakes.text().isBlank()) {
            readings.add(quakes.text().replaceAll("\\s+", " ").trim());
        }
        Element so2 = bulletin.selectFirst("tr:has(b:containsOwn(Sulfur Dioxide)) td:eq(1)");
        if (so2 != null && !so2.text().isBlank()) {
            // "2049 tonnes / day (07 December 2026)" -> "2049 tonnes/day"
            String flux = so2.text().replaceAll("\\(.*?\\)", "").replaceAll("\\s*/\\s*", "/").trim();
            readings.add(flux + " of sulfur dioxide");
        }

        if (!readings.isEmpty()) {
            summary.append(": ").append(String.join(" and ", readings));
        }
        return summary.append('.').toString();
    }

    private static SSLSocketFactory createTrustAllSocketFactory() {
        try {
            TrustManager[] trustAllCerts = new TrustManager[]{
                new X509TrustManager() {
                    public X509Certificate[] getAcceptedIssuers() { return new X509Certificate[0]; }
                    public void checkClientTrusted(X509Certificate[] certs, String authType) {}
                    public void checkServerTrusted(X509Certificate[] certs, String authType) {}
                }
            };
            SSLContext sslContext = SSLContext.getInstance("TLS");
            sslContext.init(null, trustAllCerts, new java.security.SecureRandom());
            return sslContext.getSocketFactory();
        } catch (Exception e) {
            return (SSLSocketFactory) SSLSocketFactory.getDefault();
        }
    }
}
