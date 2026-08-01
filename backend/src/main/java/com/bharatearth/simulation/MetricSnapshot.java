package com.bharatearth.simulation;

import java.util.Map;

public record MetricSnapshot(int month, Map<MetricType, Double> values) {}
