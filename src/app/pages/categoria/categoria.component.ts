import { Component, OnInit } from '@angular/core';
import { CategoriaService } from '../../categoria.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

interface Categoria {
  id: string;
  nombre: string;
  tipos: string[];
}

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './categoria.component.html',
  styleUrls: ['./categoria.component.scss']
})
export class CategoriaComponent implements OnInit {

  categorias: Categoria[] = [];
  mostrarFormularioCategoria = false;

  nombre: string = '';
  tipos: string[] = [];
  tiposInput: string = ''; // Campo para input tipo texto separado por coma
  categoriaEditando: boolean = false;
  categoriaSeleccionada: Categoria | null = null;

  constructor(private categoriaService: CategoriaService) {}

  ngOnInit(): void {
    this.obtenerCategorias();
  }

  obtenerCategorias(): void {
    this.categoriaService.obtenerCategorias().subscribe(
      (categorias) => {
        this.categorias = categorias.map(cat => ({
          ...cat,
          tipos: Array.isArray(cat.tipos)
            ? cat.tipos.map((t: any) => (typeof t === 'object' && t !== null && 'nombre' in t ? t.nombre : t))
            : []
        }));
      },
      (error) => {
        console.error('Error al obtener categorías', error);
      }
    );
  }

  crearCategoria(): void {
    this.actualizarTiposDesdeInput();
    this.categoriaService.crearCategoria(this.nombre, this.tipos).subscribe(
      (response) => {
        console.log('Categoría creada correctamente', response);
        this.limpiarFormulario();
        this.obtenerCategorias();
      },
      (error) => {
        console.error('Error al crear categoría', error);
      }
    );
  }

  editarCategoria(id: string): void {
    this.actualizarTiposDesdeInput();
    this.categoriaService.editarCategoria(id, this.nombre, this.tipos).subscribe(
      (response) => {
        console.log('Categoría actualizada correctamente', response);
        this.limpiarFormulario();
        this.obtenerCategorias();
      },
      (error) => {
        console.error('Error al actualizar categoría', error);
      }
      
    );
    
    this.mostrarFormularioCategoria = true;
  }

  eliminarCategoria(id: string): void {
    this.categoriaService.eliminarCategoria(id).subscribe(
      (response) => {
        console.log('Categoría eliminada correctamente', response);
        this.obtenerCategorias();
      },
      (error) => {
        console.error('Error al eliminar categoría', error);
      }
    );
  }

  seleccionarCategoria(categoria: Categoria): void {
    this.categoriaEditando = true;
    this.categoriaSeleccionada = categoria;
    this.nombre = categoria.nombre;
    this.tipos = categoria.tipos;
    this.tiposInput = categoria.tipos.join(', ');
     this.mostrarFormularioCategoria = true; 
  }

  actualizarTiposDesdeInput(): void {
    this.tipos = this.tiposInput.split(',').map(t => t.trim()).filter(t => t.length > 0);
  }

  cancelarEdicion(): void {
    this.limpiarFormulario();
  }

  private limpiarFormulario(): void {
    this.categoriaEditando = false;
    this.categoriaSeleccionada = null;
    this.nombre = '';
    this.tipos = [];
    this.tiposInput = '';
  }
}
