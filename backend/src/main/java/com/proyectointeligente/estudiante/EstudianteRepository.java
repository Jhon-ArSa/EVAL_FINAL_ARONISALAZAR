package com.proyectointeligente.estudiante;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EstudianteRepository extends JpaRepository<Estudiante, Long> {
    Optional<Estudiante> findByCodigo(String codigo);
    Optional<Estudiante> findByDni(String dni);
}
