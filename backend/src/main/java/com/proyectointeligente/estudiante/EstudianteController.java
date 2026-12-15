package com.proyectointeligente.estudiante;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.net.URI;
import java.util.List;
import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping("/students")
public class EstudianteController {
    private final EstudianteRepository estudiantes;

    public EstudianteController(EstudianteRepository estudiantes) { this.estudiantes = estudiantes; }

    public record DatosEstudiante(
        @NotBlank @Size(max = 50) String codigo,
        @NotBlank @Size(max = 30) String dni,
        @NotBlank @Size(max = 100) String nombres,
        @NotBlank @Size(max = 100) String apellidos,
        @NotBlank @Email @Size(max = 254) String correoElectronico,
        @NotBlank @Size(max = 150) String carreraProfesional
    ) { }

    @GetMapping
    public List<Estudiante> listar() { return estudiantes.findAll(); }

    @GetMapping("/{id}")
    public Estudiante obtener(@PathVariable Long id) { return buscar(id); }

    @PostMapping
    public ResponseEntity<Estudiante> crear(@Valid @RequestBody DatosEstudiante datos) {
        Estudiante estudiante = new Estudiante(datos.codigo(), datos.dni(), datos.nombres(), datos.apellidos(),
            datos.correoElectronico(), datos.carreraProfesional());
        Estudiante guardado = estudiantes.saveAndFlush(estudiante);
        URI ubicacion = ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}")
            .buildAndExpand(guardado.getId()).toUri();
        return ResponseEntity.created(ubicacion).body(guardado);
    }

    @PutMapping("/{id}")
    public Estudiante actualizar(@PathVariable Long id, @Valid @RequestBody DatosEstudiante datos) {
        Estudiante estudiante = buscar(id);
        estudiante.setCodigo(datos.codigo());
        estudiante.setDni(datos.dni());
        estudiante.setNombres(datos.nombres());
        estudiante.setApellidos(datos.apellidos());
        estudiante.setCorreoElectronico(datos.correoElectronico());
        estudiante.setCarreraProfesional(datos.carreraProfesional());
        return estudiantes.saveAndFlush(estudiante);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        estudiantes.delete(buscar(id));
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> conflicto() {
        return ResponseEntity.status(HttpStatus.CONFLICT)
            .body(Map.of("mensaje", "No se pudo guardar el estudiante; verifica que el código y el DNI sean únicos."));
    }

    private Estudiante buscar(Long id) {
        return estudiantes.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Estudiante no encontrado"));
    }
}
