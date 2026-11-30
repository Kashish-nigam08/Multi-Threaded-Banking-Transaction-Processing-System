
package banking_system;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class OpenApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void openApiDocumentationIsPubliclyAccessible()
            throws Exception {

        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.info.title")
                        .value("Banking Transaction Processing System"));
    }

    @Test
    void openApiDefinesJwtBearerAuthentication()
            throws Exception {

        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath(
                        "$.components.securitySchemes.bearerAuth.type"
                ).value("http"))
                .andExpect(jsonPath(
                        "$.components.securitySchemes.bearerAuth.scheme"
                ).value("bearer"))
                .andExpect(jsonPath(
                        "$.components.securitySchemes.bearerAuth.bearerFormat"
                ).value("JWT"));
    }

    @Test
    void openApiDocumentsBankingEndpoints()
            throws Exception {

        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath(
                        "$.paths['/api/auth/login'].post"
                ).exists())
                .andExpect(jsonPath(
                        "$.paths['/api/accounts/me'].post"
                ).exists())
                .andExpect(jsonPath(
                        "$.paths['/api/transactions/deposit'].post"
                ).exists())
                .andExpect(jsonPath(
                        "$.paths['/api/transactions/withdraw'].post"
                ).exists())
                .andExpect(jsonPath(
                        "$.paths['/api/transactions/transfer'].post"
                ).exists())
                .andExpect(jsonPath(
                        "$.paths['/api/reports/overview'].get"
                ).exists());
    }

    @Test
    void protectedEndpointDocumentsSecurityRequirement()
            throws Exception {

        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath(
                        "$.paths['/api/transactions/deposit'].post.security[0].bearerAuth"
                ).isArray());
    }
}
