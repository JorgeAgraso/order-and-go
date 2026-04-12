package com.cifpvillaaguimes.orderandgo.repository;

import com.cifpvillaaguimes.orderandgo.model.Usuario;
import com.cifpvillaaguimes.orderandgo.model.Usuario.Rol;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByEmail(String email);
    
    boolean existsByEmail(String email);
    
    List<Usuario> findByRol(Rol rol);
    
    List<Usuario> findByRolAndActivo(Rol rol, Boolean activo);
    
    @Query("SELECT u FROM Usuario u WHERE " +
           "LOWER(u.nombre) LIKE LOWER(CONCAT('%', :busqueda, '%')) OR " +
           "LOWER(u.apellidos) LIKE LOWER(CONCAT('%', :busqueda, '%'))")
    List<Usuario> buscarPorNombreOApellidos(@Param("busqueda") String busqueda);
    
    long countByRolAndActivo(Rol rol, Boolean activo);
    
    List<Usuario> findByActivo(Boolean activo);

    List<Usuario> findAllByOrderByApellidosAscNombreAsc();
}