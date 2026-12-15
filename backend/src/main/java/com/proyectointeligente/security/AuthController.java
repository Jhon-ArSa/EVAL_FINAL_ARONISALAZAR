package com.proyectointeligente.security;

import com.proyectointeligente.user.Usuario;
import com.proyectointeligente.user.UsuarioRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.bind.annotation.*;

@RestController
public class AuthController {
    private final UsuarioRepository usuarios;
    private final PasswordEncoder passwords;
    private final JwtEncoder encoder;
    private final long expiration;

    public AuthController(UsuarioRepository usuarios, PasswordEncoder passwords, JwtEncoder encoder,
                          @Value("${app.jwt.expiration-seconds}") long expiration) {
        if (expiration <= 0) throw new IllegalArgumentException("La duración del JWT debe ser positiva");
        this.usuarios = usuarios;
        this.passwords = passwords;
        this.encoder = encoder;
        this.expiration = expiration;
    }

    public record Credenciales(@NotBlank @Email @Size(max = 254) String email,
                               @NotBlank @Size(min = 8, max = 72) String password) { }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody Credenciales datos) {
        if (datos.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "La contraseña no puede superar 72 bytes UTF-8"));
        }
        String email = normalizar(datos.email());
        try {
            usuarios.saveAndFlush(new Usuario(email, passwords.encode(datos.password())));
            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("mensaje", "Usuario registrado correctamente"));
        } catch (DataIntegrityViolationException ex) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("mensaje", "No se pudo registrar el usuario"));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody Credenciales datos) {
        var usuario = usuarios.findByEmail(normalizar(datos.email()));
        if (usuario.isEmpty() || !passwords.matches(datos.password(), usuario.get().getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("mensaje", "Credenciales inválidas"));
        }
        Instant ahora = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder().issuer("proyecto-inteligente")
            .subject(usuario.get().getId().toString()).issuedAt(ahora).expiresAt(ahora.plusSeconds(expiration)).build();
        String token = encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
        return ResponseEntity.ok(Map.of("token", token, "tipo", "Bearer", "expiraEn", expiration));
    }

    private static String normalizar(String email) { return email.trim().toLowerCase(Locale.ROOT); }
}
