import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { FormCajaComponent } from '../components/form-caja/form-caja.component';
import { Caja } from '../api/caja';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CajaDialogService {

  constructor(private dialog: MatDialog) { }

  openCajaDialog(data?: Caja): Observable<Caja | undefined> {
    const dialogRef = this.dialog.open(FormCajaComponent, {
      disableClose: false,
      autoFocus: true,
      data: data || {}
    });

    return dialogRef.afterClosed();
  }

  openCajaDialogForEdit(caja: Caja): Observable<Caja | undefined> {
    return this.openCajaDialog(caja);
  }

  openCajaDialogForCreate(): Observable<Caja | undefined> {
    return this.openCajaDialog();
  }
}
