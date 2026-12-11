// *****************************************************************************
// InformeHtmlService — prepara el documento independiente que imprimirá
// Puppeteer. Se mantiene separado de InformeService para que la comunicación
// HTTP y la plantilla del informe tengan responsabilidades distintas.
//
// Este servicio no muestra el HTML en una pantalla Angular. Devuelve un string
// con un documento completo porque el backend recibirá ese string y lo cargará
// en una página de Chromium antes de convertirlo en PDF.
// *****************************************************************************
import { Injectable } from '@angular/core';
import { Restaurante } from '../interface/restaurante';

// Estos datos describen los filtros que se mostrarán en la cabecera del PDF.
// La interfaz solo existe durante la comprobación de TypeScript: al ejecutar
// la aplicación no se crea ningún objeto adicional por haberla declarado.
export interface FiltrosInforme {
  busqueda: string;
  territorios: string[];
  localidades: string[];
}

@Injectable({ providedIn: 'root' })
export class InformeHtmlService {
  // El HTML incluye sus propios estilos porque Puppeteer no puede reutilizar
  // directamente los estilos SCSS encapsulados de Angular/Ionic. El método es
  // público porque InformeService lo utiliza como paso de su flujo de exportación.
  construirHTML(
    restaurantes: Restaurante[],
    imagenes: Record<string, string>,
    filtros: FiltrosInforme
  ): string {
    const escapar = (valor: unknown): string => String(valor ?? '').replace(/[&<>"']/g, caracter => {
      const entidades: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      };
      return entidades[caracter];
    });

    const filas = restaurantes.map(r => `
      <tr>
        <td>${escapar(r.documentName)}</td>
        <td>${escapar(r.locality)}</td>
        <td>${escapar(r.territory)}</td>
        <td>${escapar(r.address)}</td>
        <td>${escapar(r.restorationType)}</td>
        <td>${escapar(r.michelinStar || '0')}</td>
        <td>${escapar(r.repsolSun || '0')}</td>
      </tr>
    `).join('');

    // Las claves coinciden con las imágenes generadas por Chart.js. Mantener
    // este contrato permite añadir gráficos sin pasar títulos por separado.
    // Los nombres coinciden con los nombres que hemos puesto en la variable configuraciones
    // del método obtenerImagenes, de esta manera sabemos qué título poner a cada gráfica
    const titulosGraficos: Record<string, string> = {
      territorios: 'Restaurantes por territorio',
      distinciones: 'Distinciones gastronómicas por territorio',
      tipos: 'Restaurantes por tipo de establecimiento',
      localidades: 'Restaurantes por localidad',
    };
    // TODO DONE 
    // Object.entries() recorre el mapa de imágenes y genera una figura por
    // cada gráfico, usando la cadena Base64 directamente como src.
    const graficos = Object.entries(imagenes)
      .map(([clave, src]) => `
        <figure class="grafico">
          <img src="${escapar(src)}" alt="${escapar(titulosGraficos[clave] ?? 'Gráfica del informe')}" />
          <figcaption>${escapar(titulosGraficos[clave] ?? 'Gráfica del informe')}</figcaption>
        </figure>
      `)
      .join('');

    // Solo se muestran los filtros con contenido; si no hay ninguno, el PDF
    // indica expresamente que contiene todos los restaurantes.
    const filtrosAplicados: string[] = [];
    if (filtros.busqueda.trim()) {
      filtrosAplicados.push(`Búsqueda: ${escapar(filtros.busqueda.trim())}`);
    }
    if (filtros.territorios.length) {
      filtrosAplicados.push(`Territorios: ${escapar(filtros.territorios.join(', '))}`);
    }
    if (filtros.localidades.length) {
      filtrosAplicados.push(`Localidades: ${escapar(filtros.localidades.join(', '))}`);
    }
    const resumenFiltros = filtrosAplicados.length
      ? `<ul>${filtrosAplicados.map(filtro => `<li>${filtro}</li>`).join('')}</ul>`
      : '<p>Todos los restaurantes (sin filtros aplicados).</p>';
    const fecha = new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
    return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <style>
          * { box-sizing: border-box; }
          body { margin: 0; color: #263238; font: 10pt Arial, sans-serif; }
          h1, h2, h3 { color: #173b57; }
          .portada { min-height: 245mm; display: flex; flex-direction: column; justify-content: center; page-break-after: always; }
          .portada h1 { margin: 0 0 12px; font-size: 30pt; }
          .portada p { color: #52616b; font-size: 13pt; }
          .filtros { margin: 18px 0 26px; padding: 12px 16px; background: #f1f5f8; border-left: 4px solid #3880ff; }
          .filtros ul { margin: 8px 0 0; padding-left: 20px; }
          table { width: 100%; border-collapse: collapse; font-size: 8pt; }
          thead { display: table-header-group; }
          th { background: #173b57; color: #fff; text-align: left; }
          th, td { padding: 7px 6px; border: 1px solid #d5dde2; overflow-wrap: anywhere; }
          tbody tr:nth-child(even) { background: #f5f7f8; }
          tr { break-inside: avoid; }
          .graficos { margin-top: 24px; page-break-before: always; }
          .rejilla-graficos { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
          .grafico { margin: 0; padding: 10px; border: 1px solid #d5dde2; break-inside: avoid; text-align: center; }
          .grafico img { display: block; width: 100%; height: auto; max-height: 105mm; object-fit: contain; }
          .grafico figcaption { margin-top: 8px; color: #52616b; font-weight: bold; }
          @media print {
            .portada { height: 245mm; }
            .graficos { page-break-before: always; }
          }
        </style>
      </head>
      <body>
        <section class="portada">
          <h1>Guía Euskadi</h1>
          <p>Informe de restaurantes</p>
          <p>Generado el ${escapar(fecha)}</p>
          <p>${restaurantes.length} restaurantes seleccionados</p>
          <div class="filtros">
            <h2>Filtros aplicados</h2>
            ${resumenFiltros}
          </div>
        </section>
        <section>
          <h2>Restaurantes seleccionados</h2>
          <table>
            <thead><tr>
              <th>Nombre</th><th>Localidad</th><th>Territorio</th><th>Dirección</th>
              <th>Tipo</th><th>Michelin</th><th>Repsol</th>
            </tr></thead>
            <tbody>${filas}</tbody>
          </table>
        </section>
        <section class="graficos">
          <h2>Gráficos</h2>
          <div class="rejilla-graficos">${graficos}</div>
        </section>
      </body>
      </html>
    `;
  }
}