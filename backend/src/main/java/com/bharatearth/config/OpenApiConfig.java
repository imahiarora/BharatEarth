package com.bharatearth.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Exposes interactive API documentation at {@code /swagger-ui.html} and {@code /v3/api-docs}. */
@Configuration
public class OpenApiConfig {

  @Bean
  public OpenAPI bharatEarthOpenApi() {
    return new OpenAPI()
        .info(
            new Info()
                .title("Bharat Earth API")
                .description(
                    "Backing service for the Bharat Earth AI Digital Twin and Decision"
                        + " Intelligence Platform. In-memory/sample-data backend — no external"
                        + " database or cache required.")
                .version("v1")
                .contact(new Contact().name("Bharat Earth Engineering"))
                .license(new License().name("Proprietary")))
        .components(
            new Components()
                .addSecuritySchemes(
                    "bearerAuth",
                    new SecurityScheme()
                        .type(SecurityScheme.Type.HTTP)
                        .scheme("bearer")
                        .bearerFormat("JWT")
                        .description("Obtain a token via POST /auth/login (see the Auth tag).")));
  }
}
