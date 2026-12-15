package com.proyectointeligente.security;

import com.proyectointeligente.controller.EstadoController;
import com.proyectointeligente.user.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest({AuthController.class, EstadoController.class})
@Import(SecurityConfig.class)
@org.springframework.test.context.TestPropertySource(properties = {
    "app.jwt.secret=12345678901234567890123456789012", "app.jwt.expiration-seconds=3600"})
class AuthSecurityTest {
    @Autowired MockMvc mvc;
    @MockitoBean UsuarioRepository usuarios;
    @MockitoBean JwtEncoder encoder;
    @MockitoBean JwtDecoder decoder;

    @Test void recursoProtegidoRequiereToken() throws Exception {
        mvc.perform(get("/api/estado")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/estado").with(jwt())).andExpect(status().isOk());
    }

    @Test void registroValidaDatos() throws Exception {
        mvc.perform(post("/register").contentType(MediaType.APPLICATION_JSON)
            .content("{\"email\":\"incorrecto\",\"password\":\"corta\"}"))
            .andExpect(status().isBadRequest());
    }

    @Test void loginRechazaUsuarioDesconocido() throws Exception {
        mvc.perform(post("/login").contentType(MediaType.APPLICATION_JSON)
            .content("{\"email\":\"nadie@ejemplo.com\",\"password\":\"clave-segura\"}"))
            .andExpect(status().isUnauthorized());
    }
}
