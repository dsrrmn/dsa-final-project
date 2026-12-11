package com.barangay.drrm.scraper;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/** PAGE sources, using markup copied from the PAGASA pages (December 2026). */
class NewsScraperServicePageTest {

    private final NewsScraperService scraper = new NewsScraperService(new ScraperProperties());

    private static ScraperProperties.Source source(String category, String summarySelector, String issuedSelector) {
        ScraperProperties.Source src = new ScraperProperties.Source();
        src.setName("PAGASA");
        src.setUrl("https://bagong.pagasa.dost.gov.ph/page");
        src.setType("PAGE");
        src.setCategory(category);
        src.setTitleSelector(".article-header");
        src.setSummarySelector(summarySelector);
        src.setIssuedSelector(issuedSelector);
        return src;
    }

    @Test
    void parsePage_readsTheDailyWeatherSynopsisAndIssueTime() {
        Document doc = Jsoup.parse("""
                <div class="article-header">Daily Weather Forecast</div>
                <div class="article-content">
                  <div class="issue"><b>Issued at: 4:00 AM, 08 December 2026  </b></div>
                  <div class="panel"><div class="panel-heading">Forecast</div>
                    <div class="panel-body"><p>Not this one.</p></div></div>
                  <div class="panel"><div class="panel-heading">Synopsis</div>
                    <div class="panel-body"><p>Easterlies affecting the country.</p></div></div>
                </div>""", "https://bagong.pagasa.dost.gov.ph/weather");

        List<NewsAdvisoryDto> items = scraper.parsePage(doc, source("WEATHER",
                ".panel:has(> .panel-heading:containsOwn(Synopsis)) .panel-body", ".issue b"));

        assertThat(items).hasSize(1);
        NewsAdvisoryDto item = items.get(0);
        assertThat(item.title()).isEqualTo("Daily Weather Forecast");
        assertThat(item.summary()).isEqualTo("Easterlies affecting the country.");
        assertThat(item.category()).isEqualTo("WEATHER");
        assertThat(item.url()).isEqualTo("https://bagong.pagasa.dost.gov.ph/weather");
        // 4:00 AM Philippine time (UTC+8) is 8:00 PM UTC the day before
        assertThat(item.publishedAt()).isEqualTo("2026-12-07T20:00:00Z");
    }

    @Test
    void parsePage_readsTheTropicalCycloneAdvisoryWithoutTheIssuedLine() {
        Document doc = Jsoup.parse("""
                <div class="col-md-12 article-header">Tropical Cyclone Advisory</div>
                <div class="col-md-12 article-content">
                  <div class="issue"><b>Issued at: 11:00 AM, 08 December 2026</b></div>
                  <div class="panel panel-danger"><div class="panel-body text-center">
                    <h3>No Active Tropical Cyclone outside the Philippine Area of Responsibility</h3>
                  </div></div>
                </div>""", "https://bagong.pagasa.dost.gov.ph/tropical-cyclone-advisory-iframe");

        List<NewsAdvisoryDto> items = scraper.parsePage(doc,
                source("ADVISORY", ".article-content", ".article-content .issue b"));

        assertThat(items).singleElement().satisfies(item -> {
            assertThat(item.title()).isEqualTo("Tropical Cyclone Advisory");
            assertThat(item.summary())
                    .isEqualTo("No Active Tropical Cyclone outside the Philippine Area of Responsibility");
            assertThat(item.publishedAt()).isEqualTo("2026-12-08T03:00:00Z");
        });
    }

    @Test
    void parsePage_returnsNothingWhenTheSummaryIsMissing() {
        Document doc = Jsoup.parse("<div class=\"article-header\">Daily Weather Forecast</div>");

        assertThat(scraper.parsePage(doc, source("WEATHER", ".panel-body", null))).isEmpty();
    }

    @Test
    void parseIssuedAt_fallsBackToNowWhenTheLineCannotBeRead() {
        assertThat(NewsScraperService.parseIssuedAt("Issued at: sometime")).isNotBlank();
        assertThat(NewsScraperService.parseIssuedAt("issued at: 4:00 am, 8 December 2026"))
                .isEqualTo("2026-12-07T20:00:00Z");
    }
}
