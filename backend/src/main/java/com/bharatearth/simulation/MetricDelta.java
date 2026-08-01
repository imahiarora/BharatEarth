package com.bharatearth.simulation;

public record MetricDelta(
    MetricType metric, double baseline, double finalValue, double absoluteChange, double percentChange) {}
