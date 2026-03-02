package com.cifpvillaaguimes.orderandgo.service;

import com.cifpvillaaguimes.orderandgo.dto.CategoriaDTO;
import com.cifpvillaaguimes.orderandgo.dto.ProductoDTO;
import com.cifpvillaaguimes.orderandgo.model.Categoria;
import com.cifpvillaaguimes.orderandgo.model.Producto;
import com.cifpvillaaguimes.orderandgo.repository.CategoriaRepository;
import com.cifpvillaaguimes.orderandgo.repository.ProductoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductoService {

    @Autowired
    private ProductoRepository productoRepository;

    @Autowired
    private CategoriaRepository categoriaRepository;

    public List<ProductoDTO> getAllProductos() {
        return productoRepository.findAll().stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }

    public List<ProductoDTO> getProductosDisponibles() {
        return productoRepository.findProductosDisponiblesConStock().stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }

    public ProductoDTO getProductoById(Long id) {
        Producto producto = productoRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Producto no encontrado"));
        return convertToDTO(producto);
    }

    public List<ProductoDTO> getProductosByCategoria(Long categoriaId) {
        Categoria categoria = categoriaRepository.findById(categoriaId)
            .orElseThrow(() -> new RuntimeException("Categoría no encontrada"));
        return productoRepository.findByCategoriaAndDisponible(categoria, true).stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }

    public List<ProductoDTO> buscarProductos(String nombre) {
        return productoRepository.buscarPorNombre(nombre).stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }

    public ProductoDTO crearProducto(Producto producto) {
        Producto nuevoProducto = productoRepository.save(producto);
        return convertToDTO(nuevoProducto);
    }

    public ProductoDTO actualizarProducto(Long id, Producto producto) {
        Producto productoExistente = productoRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        productoExistente.setNombre(producto.getNombre());
        productoExistente.setDescripcion(producto.getDescripcion());
        productoExistente.setPrecio(producto.getPrecio());
        productoExistente.setCategoria(producto.getCategoria());
        productoExistente.setStockActual(producto.getStockActual());
        productoExistente.setDisponible(producto.getDisponible());
        productoExistente.setImagenUrl(producto.getImagenUrl());

        Producto actualizado = productoRepository.save(productoExistente);
        return convertToDTO(actualizado);
    }

    public void eliminarProducto(Long id) {
        if (!productoRepository.existsById(id)) {
            throw new RuntimeException("Producto no encontrado");
        }
        productoRepository.deleteById(id);
    }

    public ProductoDTO convertToDTO(Producto producto) {
        CategoriaDTO categoriaDTO = null;
        if (producto.getCategoria() != null) {
            categoriaDTO = CategoriaDTO.builder()
                .id(producto.getCategoria().getId())
                .nombre(producto.getCategoria().getNombre())
                .descripcion(producto.getCategoria().getDescripcion())
                .activo(producto.getCategoria().getActivo())
                .build();
        }

        return ProductoDTO.builder()
            .id(producto.getId())
            .nombre(producto.getNombre())
            .descripcion(producto.getDescripcion())
            .precio(producto.getPrecio())
            .categoria(categoriaDTO)
            .stockActual(producto.getStockActual())
            .disponible(producto.getDisponible())
            .imagenUrl(producto.getImagenUrl())
            .build();
    }
}