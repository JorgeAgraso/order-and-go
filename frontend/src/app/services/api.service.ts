import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:8080/api';
  private userId: number | null = null;

  constructor(private http: HttpClient) {}

  // ============================================
  // AUTH
  // ============================================
  
  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/login`, { email, password });
  }

  register(data: {
    nombre: string;
    apellidos: string;
    email: string;
    password: string;
    rol: string;
    telefono?: string;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register`, data);
  }

  getCurrentUser(): Observable<any> {
    const headers = new HttpHeaders({
      'User-Id': this.userId?.toString() || ''
    });
    return this.http.get(`${this.apiUrl}/auth/me`, { headers });
  }

  // ============================================
  // PRODUCTOS
  // ============================================
  
  getProductos(): Observable<any> {
    return this.http.get(`${this.apiUrl}/productos/disponibles`);
  }

  getAllProductos(): Observable<any> {
    return this.http.get(`${this.apiUrl}/productos`);
  }

  getProductoById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/productos/${id}`);
  }

  crearProducto(producto: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/productos`, producto);
  }

  actualizarProducto(id: number, producto: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/productos/${id}`, producto);
  }

  eliminarProducto(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/productos/${id}`);
  }

  // ============================================
  // CATEGORIAS
  // ============================================
  
  getCategorias(): Observable<any> {
    return this.http.get(`${this.apiUrl}/categorias/activas`);
  }

  // ============================================
  // PEDIDOS
  // ============================================
  
  crearPedido(pedido: {
    productos: Array<{ productoId: number; cantidad: number }>;
    horaRecogida: string;
    observaciones?: string;
  }): Observable<any> {
    const headers = new HttpHeaders({
      'User-Id': this.userId?.toString() || ''
    });
    return this.http.post(`${this.apiUrl}/pedidos`, pedido, { headers });
  }

  getMisPedidos(): Observable<any> {
    const headers = new HttpHeaders({
      'User-Id': this.userId?.toString() || ''
    });
    return this.http.get(`${this.apiUrl}/pedidos/mis-pedidos`, { headers });
  }

  getPedidoById(id: number): Observable<any> {
    const headers = new HttpHeaders({
      'User-Id': this.userId?.toString() || ''
    });
    return this.http.get(`${this.apiUrl}/pedidos/${id}`, { headers });
  }

  cancelarPedido(id: number): Observable<any> {
    const headers = new HttpHeaders({
      'User-Id': this.userId?.toString() || ''
    });
    return this.http.put(`${this.apiUrl}/pedidos/${id}/cancelar`, {}, { headers });
  }

  // ============================================
  // CAFETERIA (solo para rol CAFETERIA)
  // ============================================
  
  getPedidosPendientes(): Observable<any> {
    return this.http.get(`${this.apiUrl}/cafeteria/pedidos/pendientes`);
  }

  getPedidosListos(): Observable<any> {
    return this.http.get(`${this.apiUrl}/cafeteria/pedidos/listos`);
  }

  cambiarEstadoPedido(id: number, estado: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/cafeteria/pedidos/${id}/estado`, { estado });
  }

  getDashboard(): Observable<any> {
    return this.http.get(`${this.apiUrl}/cafeteria/dashboard`);
  }

  /** Lista de usuarios (solo rol CAFETERIA); requiere cabecera User-Id. */
  getUsuariosCafeteria(): Observable<any> {
    const headers = new HttpHeaders({
      'User-Id': this.getUserId()?.toString() || '',
    });
    return this.http.get(`${this.apiUrl}/cafeteria/usuarios`, { headers });
  }

  actualizarRolUsuarioCafeteria(usuarioId: number, rol: string): Observable<any> {
    const headers = new HttpHeaders({
      'User-Id': this.getUserId()?.toString() || '',
    });
    return this.http.put(
      `${this.apiUrl}/cafeteria/usuarios/${usuarioId}/rol`,
      { rol },
      { headers }
    );
  }

  // ============================================
  // HELPERS
  // ============================================
  
  setUserId(id: number) {
    this.userId = id;
    localStorage.setItem('userId', id.toString());
  }

  getUserId(): number | null {
    if (!this.userId) {
      const stored = localStorage.getItem('userId');
      this.userId = stored ? parseInt(stored) : null;
    }
    return this.userId;
  }

  clearUserId() {
    this.userId = null;
    localStorage.removeItem('userId');
  }
}