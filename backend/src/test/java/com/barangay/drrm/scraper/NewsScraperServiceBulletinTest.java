package com.barangay.drrm.scraper;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/** PHIVOLCS volcano bulletin summaries, using markup copied from a Mayon bulletin (December 2026). */
class NewsScraperServiceBulletinTest {

    @Test
    void summarizeBulletin_buildsOneReadableSentence() {
        Document bulletin = Jsoup.parse("""
                <p class="txt-date">Date: 08 December 2026</p>
                <p class="txt-status">(Intensified Unrest / Magmatic Unrest)</p>
                <table class="tbl-antan"><tr>
                  <td><p class="antas">ALERT LEVEL</p></td><td><div class="circle">3</div></td>
                </tr></table>
                <table class="table table-striped">
                  <tr><td><p><b>Seismicity</b></p></td>
                      <td><p class="txt-no-eq bold newfont">20<span class="txt-vq bold">  volcanic earthquakes</span></p></td></tr>
                  <tr><td><p><b>Sulfur Dioxide Flux</b></p></td>
                      <td><p class="bold txtleft newfont">2049 tonnes / day (07 December 2026)</p></td></tr>
                  <tr><td><b>Plume</b></td>
                      <td><p class="bold txtleft newfont">300 meters above the crater; Weak emission</p></td></tr>
                </table>""");

        assertThat(NewsScraperService.summarizeBulletin(bulletin)).isEqualTo(
                "Alert Level 3 (Intensified Unrest / Magmatic Unrest): "
                        + "20 volcanic earthquakes and 2049 tonnes/day of sulfur dioxide.");
    }

    @Test
    void summarizeBulletin_returnsEmptyWhenTheAlertLevelIsMissing() {
        // Lets the scraper fall back to the raw bulletin text if PHIVOLCS changes its layout
        assertThat(NewsScraperService.summarizeBulletin(Jsoup.parse("<p>Something else</p>"))).isEmpty();
    }
}
