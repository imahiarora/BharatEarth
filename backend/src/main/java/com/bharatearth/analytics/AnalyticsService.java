package com.bharatearth.analytics;

import java.util.UUID;

public interface AnalyticsService {

  AnalyticsOverviewResponse overview();

  RegionAnalyticsResponse regionAnalytics(UUID regionId);
}
