package com.cifpvillaaguimes.orderandgo.repository;

import com.cifpvillaaguimes.orderandgo.model.DetallePedido;
import com.cifpvillaaguimes.orderandgo.model.Pedido;
import com.cifpvillaaguimes.orderandgo.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DetallePedidoRepository extends JpaRepository<DetallePedido, Long> {

    List<DetallePedido> findByPedido(Pedido pedido);
    
    List<DetallePedido> findByProducto(Producto producto);
    
    @Query("SELECT dp.producto.id, SUM(dp.cantidad) as total " +
           "FROM DetallePedido dp " +
           "GROUP BY dp.producto.id " +
           "ORDER BY total DESC " +
           "LIMIT :limite")
    List<Object[]> findProductosMasVendidos(@Param("limite") int limite);
    
    @Query("SELECT COALESCE(SUM(dp.cantidad), 0) FROM DetallePedido dp WHERE dp.producto = :producto")
    Long countCantidadVendidaDeProducto(@Param("producto") Producto producto);
    
    @Query("SELECT dp FROM DetallePedido dp WHERE cast(dp.pedido.fechaPedido as localdate) = CURRENT_DATE")
List<DetallePedido> findDetallesDeHoy();
}