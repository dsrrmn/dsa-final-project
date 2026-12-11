package com.barangay.drrm.scraper;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/news")
public class NewsController {

    private final NewsScraperService scraper;

    public NewsController(NewsScraperService scraper) {
        this.scraper = scraper;
    }

    @GetMapping
    public List<NewsAdvisoryDto> getNews(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String source) {

        return scraper.getCached().stream()
                .filter(n -> category == null || n.category().equalsIgnoreCase(category))
                .filter(n -> source   == null || n.source().toLowerCase(Locale.ROOT)
                                                  .contains(source.toLowerCase(Locale.ROOT)))
                .toList();
    }

    @PostMapping("/refresh")
    public String refresh() {
        scraper.refresh();
        return "Refreshed. Cached items: " + scraper.getCached().size();
    }
}
