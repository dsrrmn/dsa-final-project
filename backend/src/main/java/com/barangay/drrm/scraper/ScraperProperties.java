package com.barangay.drrm.scraper;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
@ConfigurationProperties(prefix = "drrm.scraper")
public class ScraperProperties {

    private long refreshIntervalMs = 900000;
    private int maxItemsPerSource = 10;
    private List<String> keywords = List.of(
            "typhoon", "bagyo", "rainfall", "flood", "baha", "landslide",
            "mayon", "volcano", "lahar", "earthquake", "evacuation", "signal",
            "advisory", "albay", "legazpi", "bicol", "ndrrmc"
    );
    private List<Source> sources = new ArrayList<>();

    public long getRefreshIntervalMs() { return refreshIntervalMs; }
    public void setRefreshIntervalMs(long refreshIntervalMs) { this.refreshIntervalMs = refreshIntervalMs; }

    public int getMaxItemsPerSource() { return maxItemsPerSource; }
    public void setMaxItemsPerSource(int maxItemsPerSource) { this.maxItemsPerSource = maxItemsPerSource; }

    public List<String> getKeywords() { return keywords; }
    public void setKeywords(List<String> keywords) { this.keywords = keywords; }

    public List<Source> getSources() { return sources; }
    public void setSources(List<Source> sources) { this.sources = sources; }

    public static class Source {
        private String name;
        private String url;
        private String type;        // RSS | HTML | PAGE (one item read from the page itself)
        private String category;    // VOLCANO | WEATHER | ADVISORY | NEWS
        private boolean enabled = true;
        private String linkSelector = "a[href]";
        private String summarySelector;
        private String titleSelector;   // PAGE: element holding the page title (falls back to name)
        private String issuedSelector;  // PAGE: element holding "Issued at: 4:00 AM, 08 December 2026"

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getUrl() { return url; }
        public void setUrl(String url) { this.url = url; }

        public String getType() { return type; }
        public void setType(String type) { this.type = type; }

        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }

        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }

        public String getLinkSelector() { return linkSelector; }
        public void setLinkSelector(String linkSelector) { this.linkSelector = linkSelector; }

        public String getSummarySelector() { return summarySelector; }
        public void setSummarySelector(String summarySelector) { this.summarySelector = summarySelector; }

        public String getTitleSelector() { return titleSelector; }
        public void setTitleSelector(String titleSelector) { this.titleSelector = titleSelector; }

        public String getIssuedSelector() { return issuedSelector; }
        public void setIssuedSelector(String issuedSelector) { this.issuedSelector = issuedSelector; }
    }
}
