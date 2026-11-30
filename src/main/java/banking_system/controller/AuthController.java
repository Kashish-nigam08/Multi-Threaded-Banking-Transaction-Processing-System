package banking_system.controller;

import banking_system.dto.AuthResponse;
import banking_system.dto.LoginRequest;
import banking_system.dto.RegisterRequest;
import banking_system.dto.RegisterResponse;
import banking_system.service.AuthService;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Profile("!benchmark")
@Tag(
    name = "01. Authentication",
    description = "Customer registration and JWT authentication"
)
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }
    @ApiResponses({
    @ApiResponse(responseCode = "201", description = "Customer registered successfully"),
    @ApiResponse(responseCode = "400", description = "Invalid registration details"),
    @ApiResponse(responseCode = "409", description = "Username or email already exists")
})
    @Operation(
    summary = "Register a customer",
    description = "Creates a customer profile and login credentials."
    )
    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(
            @Valid @RequestBody RegisterRequest request
    ) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(authService.register(request));
    }
    @ApiResponses({
    @ApiResponse(responseCode = "200", description = "Authentication successful"),
    @ApiResponse(responseCode = "400", description = "Invalid request"),
    @ApiResponse(responseCode = "401", description = "Invalid credentials")
})
    @Operation(
    summary = "Authenticate a user",
    description = "Validates credentials and returns a JWT access token."
    )
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request
    ) {
        return ResponseEntity.ok(
                authService.login(request)
        );
    }
}
