package com.bharatearth.simulation;

import java.util.UUID;

/**
 * Runs a {@link Scenario} against the deterministic metric model and returns the full result.
 * Implementations must not use randomness, machine learning, or any external/AI service —
 * running the same scenario twice must produce byte-identical output.
 */
public interface SimulationEngine {

  SimulationResult run(UUID scenarioId);
}
