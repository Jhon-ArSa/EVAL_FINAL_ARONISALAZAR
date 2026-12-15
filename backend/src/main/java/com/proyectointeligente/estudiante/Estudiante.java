package com.proyectointeligente.estudiante;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "estudiantes", uniqueConstraints = {
    @UniqueConstraint(name = "uk_estudiantes_codigo", columnNames = "codigo"),
    @UniqueConstraint(name = "uk_estudiantes_dni", columnNames = "dni")
})
public class Estudiante {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank @Size(max = 50)
    @Column(nullable = false, length = 50)
    private String codigo;

    @NotBlank @Size(max = 30)
    @Column(nullable = false, length = 30)
    private String dni;

    @NotBlank @Size(max = 100)
    @Column(nullable = false, length = 100)
    private String nombres;

    @NotBlank @Size(max = 100)
    @Column(nullable = false, length = 100)
    private String apellidos;

    @NotBlank @Email @Size(max = 254)
    @Column(name = "correo_electronico", nullable = false, length = 254)
    private String correoElectronico;

    @NotBlank @Size(max = 150)
    @Column(name = "carrera_profesional", nullable = false, length = 150)
    private String carreraProfesional;

    protected Estudiante() { }

    public Estudiante(String codigo, String dni, String nombres, String apellidos,
                      String correoElectronico, String carreraProfesional) {
        this.codigo = codigo;
        this.dni = dni;
        this.nombres = nombres;
        this.apellidos = apellidos;
        this.correoElectronico = correoElectronico;
        this.carreraProfesional = carreraProfesional;
    }

    public Long getId() { return id; }
    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }
    public String getDni() { return dni; }
    public void setDni(String dni) { this.dni = dni; }
    public String getNombres() { return nombres; }
    public void setNombres(String nombres) { this.nombres = nombres; }
    public String getApellidos() { return apellidos; }
    public void setApellidos(String apellidos) { this.apellidos = apellidos; }
    public String getCorreoElectronico() { return correoElectronico; }
    public void setCorreoElectronico(String correoElectronico) { this.correoElectronico = correoElectronico; }
    public String getCarreraProfesional() { return carreraProfesional; }
    public void setCarreraProfesional(String carreraProfesional) { this.carreraProfesional = carreraProfesional; }
}
