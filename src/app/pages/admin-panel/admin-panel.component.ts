import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoriaService } from '../../categoria.service';
import { ServiciosService } from '../../services/servicios.service';
import { ChangeDetectorRef } from '@angular/core';


@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-panel.component.html',
  styleUrls: ['./admin-panel.component.scss']
})
export class AdminPanelComponent implements OnInit {

  form: FormGroup;
  categorias: any[] = [];
  tiposDisponibles: string[] = [];
  servicios: any[] = [];
  editandoId: string | null = null;
  mostrarFormulario = false;


  constructor(
    private fb: FormBuilder,
    private categoriaService: CategoriaService,
    private servicioService: ServiciosService,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      nombre: ['', Validators.required],
      categoria: [null, Validators.required],
      subservicios: this.fb.array([])
    });
  }

  ngOnInit(): void {
    this.categoriaService.obtenerCategorias().subscribe(data => {
      this.categorias = data;
    });

    this.obtenerServicios();
  }

  asFormArray(control: any): FormArray {
    return control as FormArray;
  }

  get subservicios(): FormArray {
    return this.form.get('subservicios') as FormArray;
  }

  obtenerServicios(): void {
    this.servicioService.obtenerServicios().subscribe(data => {
      this.servicios = data;
    });
  }

  onCategoriaSeleccionada(): void {
    const categoria = this.form.value.categoria;
    this.tiposDisponibles = categoria ? categoria.tipos : [];
    this.subservicios.clear();
  }

  agregarSubservicio(): void {
    const subForm = this.fb.group({
      nombre: ['', Validators.required],
      precios: this.fb.array(this.tiposDisponibles.map(tipo =>
        this.fb.group({
          tipoVehiculo: [tipo],
          precio: [0, [Validators.required, Validators.min(0)]]
        })
      ))
    });
    this.subservicios.push(subForm);
  }

  eliminarSubservicio(index: number): void {
    this.subservicios.removeAt(index);
  }

  enviar(): void {
    if (this.form.invalid) return;

    const servicio = {
      nombre: this.form.value.nombre,
      subservicios: this.form.value.subservicios
    };

    if (this.editandoId) {
      console.log('Enviando al backend el servicio actualizado:', JSON.stringify(servicio, null, 2));

      this.servicioService.editarServicio(this.editandoId, servicio).subscribe(
        res => {
          alert('Servicio actualizado');
          this.obtenerServicios();
          this.resetearFormulario();
          this.editandoId = null;
        },
        err => alert('Error al actualizar servicio')
      );
    } else {

    

    // Modo crear
    this.servicioService.crearServicio(servicio).subscribe(
      res => {
        alert('Servicio creado correctamente');
        this.obtenerServicios();
        this.resetearFormulario();
      },
      err => alert('Error al crear servicio')
    );
  }
  }

  eliminarServicio(servicio: any): void {
    if (!confirm('¿Estás seguro de eliminar este servicio?')) return;

    this.servicioService.eliminarServicio(servicio.id).subscribe(
      res => {
        alert('Servicio eliminado correctamente');
        this.obtenerServicios();
      },
      err => alert('Error al eliminar servicio')
    );
  }

  resetearFormulario(): void {
    this.form.reset();
    this.form.setControl('subservicios', this.fb.array([]));
    this.tiposDisponibles = [];
  }


  editarServicio(servicio: any): void {
  console.log('Editando servicio:',servicio)
  this.editandoId = servicio.id;
  this.form.patchValue({ nombre: servicio.nombre });
  this.form.get('categoria')?.clearValidators();
  this.form.get('categoria')?.updateValueAndValidity();

  console.log('Editando ID:', this.editandoId);


  const subserviciosFormArray = new FormArray<FormGroup>([]); 

  for (const sub of servicio.subservicios) {
    const preciosArray = new FormArray<FormGroup>(
      sub.precios.map((precio: any) =>
        this.fb.group({
          tipoVehiculo: [precio.tipoVehiculo],
          precio: [precio.precio, [Validators.required, Validators.min(0)]]
        })
      )
    );

    subserviciosFormArray.push(
      this.fb.group({
        nombre: [sub.nombre, Validators.required],
        precios: preciosArray
      })
    );
  }
  
  this.form.setControl('subservicios', subserviciosFormArray);
  this.cdr.detectChanges();

  this.mostrarFormulario = true;
}


  
}



