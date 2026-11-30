package banking_system.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.security.SecurityScheme;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

@Configuration
@Profile("!benchmark")
public class OpenApiConfig {

    @Bean
    public OpenAPI bankingOpenAPI() {

        return new OpenAPI()

                .info(new Info()
                        .title("Banking Transaction Processing System")
                        .version("1.0.0")
                        .description(
                                "Secure banking REST API supporting "
                                + "account management, deposits, withdrawals, "
                                + "fund transfers, transaction history, "
                                + "financial reporting and JWT authentication."
                        )
                        .contact(new Contact()
                                .name("Banking System Development")
                        )
                )

                .components(new Components()
                        .addSecuritySchemes(
                                "bearerAuth",
                                new SecurityScheme()
                                        .name("bearerAuth")
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")
                        )
                );
    }
}
