package com.bharatearth.simulation;

public record InterventionCatalogEntry(
    InterventionType id, String displayName, String description, double costPerUnitIntensityInrCrore) {}
