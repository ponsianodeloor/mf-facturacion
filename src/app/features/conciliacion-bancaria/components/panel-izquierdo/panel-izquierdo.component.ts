import { Component, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { ScrollingModule, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Observable } from 'rxjs';
import { DatePipe, CommonModule } from '@angular/common';
import { MatBadgeModule } from '@angular/material/badge';
import { CdkMenuModule } from '@angular/cdk/menu';

@Component({
  selector: 'app-panel-izquierdo',
  standalone: true,
  imports: [
    CommonModule,
    ScrollingModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    DatePipe,
    MatBadgeModule,
    CdkMenuModule
  ],
  templateUrl: './panel-izquierdo.component.html',
  styleUrl: './panel-izquierdo.component.scss'
})
export class PanelIzquierdoComponent {
  @Input() serviceMethod!: (page: number, search?: string) => Observable<any[]>;
  @Output() selectObject = new EventEmitter<any>();
  @Output() deleteObject = new EventEmitter<any>();
  @ViewChild('viewport') viewport!: CdkVirtualScrollViewport;

  items: any[] = [];
  page = 1;
  search = '';
  loading = false;
  allLoaded = false;

  ngOnInit() {
    this.loadItems();
  }

  loadItems(reset: boolean = false) {
    if (this.loading || this.allLoaded) return;
    this.loading = true;
    if (reset) {
      this.page = 1;
      this.items = [];
      this.allLoaded = false;
    }
    this.serviceMethod(this.page, this.search).subscribe({
      next: (data) => {
        if (data && data.length > 0) {
          this.items = [...this.items, ...data];
          this.page++;
        } else {
          this.allLoaded = true;
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  onScroll(event: any) {
    if (!this.viewport) return;

    const element = event.target;
    const scrollTop = element.scrollTop;
    const scrollHeight = element.scrollHeight;
    const clientHeight = element.clientHeight;

    // Detectar cuando el usuario está cerca del final (dentro de 100px del final)
    const threshold = 100;
    const isNearBottom = scrollTop + clientHeight >= scrollHeight - threshold;

    if (isNearBottom && !this.loading && !this.allLoaded) {
      this.loadItems();
    }
  }

  onSearch(searchValue: string) {
    this.search = searchValue;
    this.loadItems(true);
  }

  onSelect(item: any) {
    this.selectObject.emit(item);
  }

  onDelete(item: any) {
    this.deleteObject.emit(item);
  }
}
