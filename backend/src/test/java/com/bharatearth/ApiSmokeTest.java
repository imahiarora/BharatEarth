package com.bharatearth;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

/**
 * End-to-end smoke coverage across all six modules, run against the real in-memory seed data —
 * there is no database/cache to mock, so these exercise the full request path.
 */
@SpringBootTest
@AutoConfigureMockMvc
class ApiSmokeTest {

  @Autowired private MockMvc mockMvc;
  @Autowired private ObjectMapper objectMapper;

  @Test
  void healthEndpointsAreUp() throws Exception {
    mockMvc.perform(get("/health")).andExpect(status().isOk()).andExpect(jsonPath("$.data.status").value("UP"));
    mockMvc.perform(get("/system/health")).andExpect(status().isOk());
    mockMvc.perform(get("/system/status")).andExpect(status().isOk()).andExpect(jsonPath("$.data.status").value("online"));
  }

  @Test
  void layersModuleServesSeedData() throws Exception {
    mockMvc.perform(get("/twin/regions")).andExpect(status().isOk()).andExpect(jsonPath("$.data.length()").value(36));
    mockMvc.perform(get("/twin/districts")).andExpect(status().isOk()).andExpect(jsonPath("$.data.length()").value(36));
    mockMvc.perform(get("/twin/cities")).andExpect(status().isOk()).andExpect(jsonPath("$.data.length()").value(36));
    mockMvc.perform(get("/twin/layers")).andExpect(status().isOk()).andExpect(jsonPath("$.data.length()").value(4));
    mockMvc.perform(get("/twin/locations/search").param("q", "Delhi")).andExpect(status().isOk());
  }

  @Test
  void missionPlannerServesSeedProjectsAndRejectsUnauthenticatedWrites() throws Exception {
    mockMvc
        .perform(get("/twin/projects"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.length()").value(greaterThanOrEqualTo(8)));

    mockMvc
        .perform(
            post("/twin/projects")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"name\":\"Test\",\"type\":\"HIGHWAY\",\"status\":\"PLANNED\",\"regionId\":\"a2f31458-b6b0-4a57-8333-2fceef682c01\",\"progressPercent\":0}"))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void simulationModuleListsCatalogsAndRunsASeededScenario() throws Exception {
    mockMvc.perform(get("/twin/simulations/metrics")).andExpect(status().isOk()).andExpect(jsonPath("$.data.length()").value(11));
    mockMvc
        .perform(get("/twin/simulations/interventions"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.length()").value(9));

    MvcResult listResult =
        mockMvc.perform(get("/twin/simulations/scenarios")).andExpect(status().isOk()).andReturn();
    JsonNode scenarios = objectMapper.readTree(listResult.getResponse().getContentAsString()).path("data");
    String scenarioId = scenarios.get(0).path("id").asText();

    mockMvc
        .perform(post("/twin/simulations/scenarios/" + scenarioId + "/run"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.timeline").isArray())
        .andExpect(jsonPath("$.data.summary.length()").value(11));

    mockMvc.perform(get("/twin/simulations/history")).andExpect(status().isOk()).andExpect(jsonPath("$.data.length()").value(1));
  }

  @Test
  void analyticsAndReportsModulesRespond() throws Exception {
    mockMvc
        .perform(get("/analytics/overview"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.totalRegions").value(36))
        .andExpect(jsonPath("$.data.totalProjects").value(greaterThanOrEqualTo(8)));

    mockMvc.perform(get("/reports")).andExpect(status().isOk()).andExpect(jsonPath("$.data.length()").value(5));
  }

  @Test
  void authFlowRegistersLogsInAndUnlocksAdminWrites() throws Exception {
    MvcResult loginResult =
        mockMvc
            .perform(
                post("/auth/login")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"email\":\"admin@bharatearth.dev\",\"password\":\"Passw0rd!\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.user.roles[0]").value("ADMIN"))
            .andReturn();
    String token =
        objectMapper.readTree(loginResult.getResponse().getContentAsString()).path("data").path("accessToken").asText();

    mockMvc
        .perform(get("/auth/session").header("Authorization", "Bearer " + token))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.email").value("admin@bharatearth.dev"));

    mockMvc
        .perform(
            post("/twin/projects")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"name\":\"Test Highway\",\"type\":\"HIGHWAY\",\"status\":\"PLANNED\",\"regionId\":\"a2f31458-b6b0-4a57-8333-2fceef682c01\",\"progressPercent\":0}"))
        .andExpect(status().isCreated());

    mockMvc
        .perform(
            post("/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"newuser@example.com\",\"password\":\"Passw0rd1\",\"fullName\":\"New User\"}"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.data.user.roles[0]").value("VIEWER"));
  }
}
