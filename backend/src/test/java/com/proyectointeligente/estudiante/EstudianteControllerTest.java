package com.proyectointeligente.estudiante;

import com.proyectointeligente.security.SecurityConfig;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(EstudianteController.class)
@Import(SecurityConfig.class)
@TestPropertySource(properties = "app.jwt.secret=12345678901234567890123456789012")
class EstudianteControllerTest {
    @Autowired MockMvc mvc;
    @MockitoBean EstudianteRepository repository;
    @MockitoBean JwtEncoder encoder;
    @MockitoBean JwtDecoder decoder;

    private static final String DATOS = """
        {"codigo":"001","dni":"0123","nombres":"Ana","apellidos":"Pérez",
         "correoElectronico":"ana@ejemplo.com","carreraProfesional":"Sistemas"}
        """;

    private Estudiante estudiante() {
        Estudiante e = new Estudiante("001", "0123", "Ana", "Pérez", "ana@ejemplo.com", "Sistemas");
        ReflectionTestUtils.setField(e, "id", 1L);
        return e;
    }

    @Test void accesoExigeAutenticacion() throws Exception {
        mvc.perform(get("/students")).andExpect(status().isUnauthorized());
    }

    @Test void listaYConsultaEstudiantes() throws Exception {
        when(repository.findAll()).thenReturn(List.of(estudiante()));
        when(repository.findById(1L)).thenReturn(Optional.of(estudiante()));
        mvc.perform(get("/students").with(jwt())).andExpect(status().isOk()).andExpect(jsonPath("$[0].dni").value("0123"));
        mvc.perform(get("/students/1").with(jwt())).andExpect(status().isOk()).andExpect(jsonPath("$.id").value(1));
    }

    @Test void creaYActualizaEstudiante() throws Exception {
        when(repository.saveAndFlush(any())).thenAnswer(invocation -> {
            Estudiante e = invocation.getArgument(0);
            ReflectionTestUtils.setField(e, "id", 1L);
            return e;
        });
        when(repository.findById(1L)).thenReturn(Optional.of(estudiante()));
        mvc.perform(post("/students").with(jwt()).contentType(MediaType.APPLICATION_JSON).content(DATOS))
            .andExpect(status().isCreated()).andExpect(header().string("Location", "http://localhost/students/1"));
        mvc.perform(put("/students/1").with(jwt()).contentType(MediaType.APPLICATION_JSON).content(DATOS))
            .andExpect(status().isOk()).andExpect(jsonPath("$.codigo").value("001"));
    }

    @Test void eliminaYDetectaInexistentes() throws Exception {
        Estudiante e = estudiante();
        when(repository.findById(1L)).thenReturn(Optional.of(e));
        mvc.perform(delete("/students/1").with(jwt())).andExpect(status().isNoContent());
        verify(repository).delete(e);
        mvc.perform(get("/students/99").with(jwt())).andExpect(status().isNotFound());
        mvc.perform(put("/students/99").with(jwt()).contentType(MediaType.APPLICATION_JSON).content(DATOS)).andExpect(status().isNotFound());
        mvc.perform(delete("/students/99").with(jwt())).andExpect(status().isNotFound());
    }

    @Test void validaDatosYConflictos() throws Exception {
        mvc.perform(post("/students").with(jwt()).contentType(MediaType.APPLICATION_JSON).content("{}"))
            .andExpect(status().isBadRequest());
        when(repository.saveAndFlush(any())).thenThrow(new DataIntegrityViolationException("duplicado"));
        mvc.perform(post("/students").with(jwt()).contentType(MediaType.APPLICATION_JSON).content(DATOS))
            .andExpect(status().isConflict());
    }
}
