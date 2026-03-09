# Instrucciones para Ionic + Angular

## Stack Tecnológico
- Framework: Ionic Framework (última versión).
- Web Framework: Angular (Standalone Components preferidos).
- UI: Ionic UI Components (ion-content, ion-header, etc.).
- Bridge: Capacitor para funciones nativas.

## Reglas de Codificaciónç
- Quiero que hagas solo que te pido y no añadas nada por tu cuenta que yo no haya dicho. 
- Usa siempre componentes de Ionic en lugar de HTML estándar (ej: `ion-button` en vez de `button`).
- Prioriza el uso de 'Standalone Components' si estamos en Angular 17+.
- Para navegación, usa `NavController` o `Router` de Angular siguiendo el patrón de Ionic.
- Las validaciones de formularios deben hacerse con ReactiveFormsModule (@angular/forms).

## Estilo de UI
- Usa variables de CSS de Ionic (`--ion-color-primary`, etc.) para el tema.
- Mantén el diseño adaptativo para iOS y Android.