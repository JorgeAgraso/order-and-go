package com.cifpvillaaguimes.orderandgo.repository;

import com.cifpvillaaguimes.orderandgo.model.Producto;
import com.cifpvillaaguimes.orderandgo.model.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface ProductoRepository extends JpaRepository<Producto, Long> {

    List<Producto> findByDisponible(Boolean disponible);
    
    List<Producto> findByCategoria(Categoria categoria);
    
    List<Producto> findByCategoriaAndDisponible(Categoria categoria, Boolean disponible);
    
    @Query("SELECT p FROM Producto p WHERE p.stockActual > 0")
    List<Producto> findProductosConStock();
    
    @Query("SELECT p FROM Producto p WHERE p.disponible = true AND p.stockActual > 0")
    List<Producto> findProductosDisponiblesConStock();
    
    @Query("SELECT p FROM Producto p WHERE p.precio BETWEEN :precioMin AND :precioMax")
    List<Producto> findByRangoPrecio(
        @Param("precioMin") BigDecimal precioMin, 
        @Param("precioMax") BigDecimal precioMax
    );
    
    @Query("SELECT p FROM Producto p WHERE LOWER(p.nombre) LIKE LOWER(CONCAT('%', :nombre, '%'))")
    List<Producto> buscarPorNombre(@Param("nombre") String nombre);
    
    @Query("SELECT p FROM Producto p WHERE p.stockActual < :umbral AND p.stockActual > 0")
    List<Producto> findProductosConStockBajo(@Param("umbral") Integer umbral);
    
    @Query("SELECT p FROM Producto p WHERE p.stockActual = 0")
    List<Producto> findProductosAgotados();
    
    long countByDisponible(Boolean disponible);
    
    long countByCategoria(Categoria categoria);
}