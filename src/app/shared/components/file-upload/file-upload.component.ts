import { Component, Input, EventEmitter, OnInit, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { FileService, ElectronicSignature } from './file.service';
import { Observable, throwError } from 'rxjs';
import { tap, switchMap, catchError } from 'rxjs/operators';

@Component({
  selector: 'app-file-upload',
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatListModule,
    MatIconModule,
    MatToolbarModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressBarModule,
  ],
})
export class FileUploadComponent implements OnInit {
  currentFile?: File;
  progress = 0;
  @Output() message = new EventEmitter<{ message: string; type: string }>();
  @Input() fileName = '';
  @Input() uuidSolicitud = '';
  @Input() isOnlyView = false;
  @Output() newItemEvent = new EventEmitter<{
    fileName: string;
    uuidSolicitud: string;
  }>();
  isDisabled = false;
  @Input() maxFileSize!: boolean;
  @Input() typeFile!: string;
  @Input() signRequired = false;
  @Input() cedulaSign!: string | string[];
  limitSizeFile!: number;
  @Input() isOneOnly = false;

  constructor(private fileSerice: FileService) {}

  ngOnInit(): void {
    if (this.isOnlyView) {
      this.disableComponent();
    }
    if (this.maxFileSize) {
      this.fileSerice.paramsFileStore().subscribe({
        next: (value) => {
          this.limitSizeFile = value;
        },
      });
    }
  }

  private disableComponent(): void {
    this.isDisabled = true;
    // Deshabilitar eventos de drag and drop
    const dropZone = document.querySelector('.drop-zone');
    if (dropZone) {
      dropZone.removeEventListener(
        'dragover',
        this.onDragOver as EventListener
      );
      dropZone.removeEventListener('drop', this.onDrop as EventListener);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFile(files[0]);
    }
  }

  selectFile(event: any): void {
    if (event.target.files && event.target.files[0]) {
      this.handleFile(event.target.files[0]);
    }
  }

  private handleFile(file: File, input?: HTMLInputElement): void {
    this.progress = 0;
    this.message.emit({ message: '', type: '' });

    if (this.maxFileSize) {
      const fileSize = file.size / (1024 * 1024); // Convert to MB
      if (fileSize >= this.limitSizeFile) {
        this.message.emit({
          message:
            'El archivo excede el tamaño máximo permitido (' +
            this.limitSizeFile +
            'MB)',
          type: 'warning',
        });
        this.fileName = '';
        this.uuidSolicitud = '';
        if (input) input.value = '';
        return;
      }
    }

    if (this.typeFile) {
      // Validación del tipo de archivo
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      if (fileExtension !== this.typeFile.toLowerCase()) {
        this.message.emit({
          message: `El archivo debe ser de tipo ${this.typeFile.toUpperCase()}`,
          type: 'warning',
        });
        this.fileName = '';
        this.uuidSolicitud = '';
        if (input) input.value = '';
        return;
      }
    }

    if (file.name && !file.name.includes('fakepath')) {
      this.currentFile = file;
      this.fileName = this.currentFile.name;

      // Si se requiere validación de firma, validar primero
      if (this.signRequired) {
        this.validateAndUpload(file);
      } else {
        this.upload();
      }
    } else {
      this.message.emit({
        message: 'Ruta de archivo no válida',
        type: 'error',
      });
      this.fileName = '';
      this.uuidSolicitud = '';
      if (input) input.value = '';
    }
  }

  private validateAndUpload(file: File): void {
    this.fileSerice.uploadFileToValidateElectronicSign(file).pipe(
      tap(() => this.message.emit({ message: 'Validando firma electrónica...', type: 'info' })),
      switchMap((resp: ElectronicSignature) => {
        // PASO 1: Verificar si el documento tiene firmas
        if (!resp.firmasValidas && resp.error) {
          // Documento sin firmas o con error específico
          this.message.emit({
            message: resp.error || 'El documento no contiene firmas electrónicas.',
            type: 'error'
          });
          return throwError(() => new Error(resp.error || 'El documento no contiene firmas electrónicas.'));
        }

        // PASO 2: Verificar si las firmas son válidas (cuando hay firmas pero no son válidas)
        if (!resp.firmasValidas) {
          this.message.emit({
            message: 'El documento contiene firmas pero no son válidas.',
            type: 'error'
          });
          return throwError(() => new Error('El documento contiene firmas pero no son válidas.'));
        }

        // PASO 3: Verificar que hay certificados (firmas válidas)
        if (!resp.certificado || resp.certificado.length === 0) {
          this.message.emit({
            message: 'No se encontraron certificados de firma válidos en el documento.',
            type: 'error'
          });
          return throwError(() => new Error('No se encontraron certificados de firma válidos en el documento.'));
        }

        // PASO 4: Verificar cédulas específicas si se proporcionan
        if (this.cedulaSign) {
          const cedulasToCheck = Array.isArray(this.cedulaSign) ? this.cedulaSign : [this.cedulaSign];
          const cedulasEncontradas: string[] = [];
          const cedulasFaltantes: string[] = [];

          // Verificar qué cédulas están presentes y cuáles faltan
          cedulasToCheck.forEach(cedula => {
            const encontrada = resp.certificado.some(c => c.cedula === cedula);
            if (encontrada) {
              cedulasEncontradas.push(cedula);
            } else {
              cedulasFaltantes.push(cedula);
            }
          });

          // Generar mensaje detallado
          let mensaje = '';
          if (this.isOneOnly && cedulasEncontradas.length > 0) {
            // Al menos una cédula está presente
            mensaje = `Documento firmado correctamente por: ${cedulasEncontradas.join(', ')}`;
            this.message.emit({ message: mensaje, type: 'success' });
          } else if (!this.isOneOnly && cedulasEncontradas.length > 0 && cedulasFaltantes.length === 0) {
            // Todas las cédulas están presentes
            mensaje = `Documento firmado correctamente por: ${cedulasEncontradas.join(', ')}`;
            this.message.emit({ message: mensaje, type: 'success' });
          } else if (cedulasEncontradas.length > 0 && cedulasFaltantes.length > 0) {
            // Algunas cédulas están presentes, otras faltan
            mensaje = `Firmantes encontrados: ${cedulasEncontradas.join(', ')}. Firmantes faltantes: ${cedulasFaltantes.join(', ')}`;
            this.message.emit({ message: mensaje, type: 'warning' });
            return throwError(() => new Error(mensaje));
          } else {
            // Ninguna cédula está presente
            mensaje = `No se encontraron las firmas requeridas. Firmantes esperados: ${cedulasToCheck.join(', ')}`;
            this.message.emit({ message: mensaje, type: 'error' });
            return throwError(() => new Error(mensaje));
          }
        } else {
          // No se especificaron cédulas, solo verificar que hay firmas válidas
          const firmantes = resp.certificado.map(c => c.cedula || 'Sin cédula').join(', ');
          this.message.emit({
            message: `Documento firmado correctamente por: ${firmantes}`,
            type: 'success'
          });
        }

        // Si todas las validaciones pasan, continuar con la subida
        return this.fileSerice.storeFileSolicitud(file);
      }),
      catchError((error) => {
        this.message.emit({
          message: 'Error al validar la firma electrónica',
          type: 'error',
        });
        this.fileName = '';
        this.uuidSolicitud = '';
        this.newItemEvent.emit({
          fileName: this.fileName,
          uuidSolicitud: this.uuidSolicitud,
        });
        return throwError(() => error);
      })
    ).subscribe({
      next: (uuidSolicitud: string) => {
        this.uuidSolicitud = uuidSolicitud;
        this.newItemEvent.emit({
          fileName: this.fileName,
          uuidSolicitud: this.uuidSolicitud,
        });
        this.message.emit({
          message: 'Archivo validado y subido exitosamente',
          type: 'success',
        });
        this.currentFile = undefined;
      },
      error: (error) => {
        console.error('Error en validación:', error);
        this.fileName = '';
        this.uuidSolicitud = '';
        this.newItemEvent.emit({
          fileName: this.fileName,
          uuidSolicitud: this.uuidSolicitud,
        });
      }
    });
  }



  upload(): void {
    if (this.currentFile) {
      this.progress = 0;
      this.message.emit({ message: 'Subiendo archivo...', type: 'info' });

      this.fileSerice.storeFileSolicitud(this.currentFile).subscribe({
        next: (event: string) => {
          this.uuidSolicitud = event;
          this.newItemEvent.emit({
            fileName: this.fileName,
            uuidSolicitud: this.uuidSolicitud,
          });
          this.message.emit({
            message: 'Archivo subido exitosamente',
            type: 'success',
          });
        },
        error: (err: any) => {
          this.progress = 0;
          this.message.emit({
            message: 'No se pudo subir el archivo',
            type: 'error',
          });
          this.fileName = '';
          this.uuidSolicitud = '';
        },
        complete: () => {
          this.currentFile = undefined;
        },
      });
    }
  }
}
