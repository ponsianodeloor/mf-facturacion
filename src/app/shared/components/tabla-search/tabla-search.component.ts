import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  ElementRef,
  ChangeDetectionStrategy,
  OnDestroy,
  ViewEncapsulation,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {DomSanitizer} from '@angular/platform-browser';
import {MatIconRegistry} from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import {
  MatPaginator,
  MatPaginatorIntl,
  MatPaginatorModule,
} from '@angular/material/paginator';

import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TableSearchPaginated, FilterOption, ColumnDefinition } from './table';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

const EDIT_ICON_PO_SELECTED = `
  <svg id="Capa_1" data-name="Capa 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 648.77 648.66"><path d="M25.23,669.51V110.44H304.35v59.41H85v440H524.77V390.54h59.52v279Z" transform="translate(-25.23 -20.85)"/>
  <path d="M534.47,20.85,674,160.38c-1,1-2.16,2.33-3.42,3.58Q509.92,324.65,349.31,485.42a17.91,17.91,0,0,1-11.25,5.34q-71.37,8.91-142.73,17.91c-3.13.4-6.29.63-10.21,1,.77-6.47,1.5-12.79,2.3-19.11q5.82-46.08,11.68-92.15c1.87-14.87,3.48-29.77,5.44-44.63a11.08,11.08,0,0,1,2.89-6q162.85-163.09,325.88-326A9.67,9.67,0,0,1,534.47,20.85ZM437,202.93a24,24,0,0,0-2,1.64Q349.61,289.94,264.3,375.36a9.78,9.78,0,0,0-2.5,5.11c-1.75,11.36-3.29,22.74-4.85,34.12-1.19,8.68-2.29,17.37-3.48,26.39a34.22,34.22,0,0,0,4,0c18-2.48,35.91-5.17,53.91-7.4A17.06,17.06,0,0,0,322,428.12Q405,344.95,488.15,262a39.6,39.6,0,0,1,4.41-3.4C473.59,239.58,455.36,221.34,437,202.93Zm151.8-42.79-53.95-53.86L481,160.09,534.88,214Z" transform="translate(-25.23 -20.85)"/></svg>
`;

const DELETE_ICON_PO_SELECTED = `
<svg id="Capa_1" data-name="Capa 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 206.86 243.83">
<path d="M187.15,84.25h14.64v3q0,68.24,0,136.47c0,14.59-8.32,25.61-22.38,29.48a32,32,0,0,1-8.41,1q-57.79.09-115.6,0c-15.1,0-26.88-9.09-30.06-23.14a34.66,34.66,0,0,1-.86-7.6q-.07-68.39,0-136.75V84.31H39.14v3.42c0,44.85.17,89.7-.12,134.55-.07,10.64,6.63,17.39,17.23,17.32,38.25-.23,76.51-.08,114.77-.09,8.15,0,13.95-4.07,15.64-11.12a26.65,26.65,0,0,0,.47-6.26q0-67.14,0-134.28Z" transform="translate(-9.8 -10.34)"/>
<path d="M63.24,47.27c2.09-6.83,4.15-13.53,6.19-20.24C71.62,19.88,76,14.59,83,11.86a19.89,19.89,0,0,1,6.93-1.38c15.73-.1,31.48-.31,47.21.09,9,.23,15.4,5.28,18.59,13.54,2.89,7.47,4.91,15.27,7.39,23.16h3.22q21.27,0,42.55,0c3.75,0,6.6,2,7.5,5.24A7.27,7.27,0,0,1,211,61.59a17.93,17.93,0,0,1-3.81.31h-188c-5.35,0-8.07-1.63-9.06-5.35-1.34-5.05,2-9.26,7.43-9.28,14.09,0,28.19,0,42.28,0Zm15.65-.11h69c-1.6-5.42-3.13-10.68-4.72-15.91-1.27-4.17-3.88-6.42-8.16-6.45-14.56-.11-29.11-.09-43.66,0a7.14,7.14,0,0,0-7.2,5C82.3,35.37,80.71,41.09,78.89,47.16Z" transform="translate(-9.8 -10.34)"/>
<path d="M150.22,157.93V114.29c0-3.17,1.16-5.75,4.18-7.11a7.24,7.24,0,0,1,7.77.86c2.26,1.71,2.77,4.16,2.76,6.83,0,11.8,0,23.6,0,35.4q0,25.66,0,51.32c0,5.7-4.57,9.39-9.5,7.8-3.35-1.07-5.18-3.76-5.18-7.83Q150.2,179.74,150.22,157.93Z" transform="translate(-9.8 -10.34)"/><path d="M120.49,158.18c0,14.63,0,29.27,0,43.91,0,5.58-4.93,9-9.92,7.15a6.54,6.54,0,0,1-4.32-4.93,19.24,19.24,0,0,1-.36-4.08q0-42.12,0-84.25a19.93,19.93,0,0,1,.23-3.54c.73-4.09,3.65-6.23,7.9-5.9a6.89,6.89,0,0,1,6.46,6.91c.12,4,0,8,0,12.07Q120.51,141.85,120.49,158.18Z" transform="translate(-9.8 -10.34)"/><path d="M76,158.22c0,14.65,0,29.29,0,43.94,0,5.51-4.71,8.9-9.67,7.13a6.68,6.68,0,0,1-4.57-5.66,19,19,0,0,1-.13-3q0-42.56,0-85.12c0-.92,0-1.84.1-2.74.42-3.91,3.25-6.31,7.32-6.24a6.71,6.71,0,0,1,6.91,6.41c.17,2.73.07,5.49.07,8.23Q76,139.69,76,158.22Z" transform="translate(-9.8 -10.34)"/></svg>
`

@Component({
  selector: 'app-tabla',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatMenuModule,
    FormsModule,
    MatSelectModule,
    MatPaginatorModule,
    MatIconModule,
    MatTooltipModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  templateUrl: './tabla-search.component.html',
  styleUrls: ['./tabla-search.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.ShadowDom,
})
export class TablaSearchComponent implements OnInit, OnChanges, AfterViewInit, OnDestroy {
  @Output() eventUpdated = new EventEmitter<void>();
  @Input() data: any[] = [];
  @Input() noPaginated: boolean = false;
  public activeColumn: string | null = null;
  @Input() acciones: string[] = ['editar', 'eliminar'];
  @Input() displayedColumns: ColumnDefinition[] = [];
  displayedColumnNames: string[] = []; // Used for MatTable
  @Input() filterableColumns: string[] = [];
  @Input() sorterableColumns: string[] = [];
  selectedFilters: { [key: string]: string } = {};
  @Output() pageChange = new EventEmitter<TableSearchPaginated>();
  @Output() selectRow = new EventEmitter<{ row: any; action: string }>();
  @Output() sortChanged = new EventEmitter<TableSearchPaginated>();
  @Output() searchEvent = new EventEmitter<TableSearchPaginated>();
  searchQuery: string = '';
  public dataSource: MatTableDataSource<any> = new MatTableDataSource();
  acciones_button: boolean = false;

  // ID único para el paginador para evitar conflictos
  private uniqueId: string;
  @ViewChild(MatPaginator) paginator: MatPaginator;

  @Output() filterChanged = new EventEmitter<{
    column: string;
    value: string;
  }>();
  @Output() download = new EventEmitter<any>();
  activeFilterOptions: { [key: string]: string | number } = {};

  // Reemplazar los inputs individuales por un objeto de configuración
  @Input() tableParams: TableSearchPaginated = {
    page: 1,
    pageSize: 10,
    searchQuery: {},
    sortBy: 'id',
    sortDirection: 'asc',
    filterOptions: [],
    filterTableColumns: [],
    totalElements: 0,
    pageIndex: 0,
    from: 0,
    to: 0,
  };

  constructor(
    private cdr: ChangeDetectorRef,
    private elementRef: ElementRef,
    private paginatorIntl: MatPaginatorIntl,
    iconRegistry: MatIconRegistry, sanitizer: DomSanitizer
  ) {
    // Generar ID único para este componente
    this.uniqueId = 'tabla-' + Math.random().toString(36).substr(2, 9);
    iconRegistry.addSvgIconLiteral('edit_icon', sanitizer.bypassSecurityTrustHtml(EDIT_ICON_PO_SELECTED));
    iconRegistry.addSvgIconLiteral('delete_icon', sanitizer.bypassSecurityTrustHtml(DELETE_ICON_PO_SELECTED));
  }

  // Método para obtener el ID único del componente
  getUniqueId(): string {
    return this.uniqueId;
  }

  // Método para aislar el paginador
  private isolatePaginator(): void {
    if (this.paginator) {
      // Asegurar que el paginador tenga un ID único
      const paginatorElement = this.elementRef.nativeElement.querySelector('mat-paginator');
      if (paginatorElement) {
        paginatorElement.id = `${this.uniqueId}-paginator`;
        paginatorElement.setAttribute('data-tabla-id', this.uniqueId);

        // Aislar el paginador del resto de la aplicación
        paginatorElement.setAttribute('data-isolated-paginator', 'true');
        paginatorElement.style.isolation = 'isolate';

        // Agregar clase específica para este paginador
        paginatorElement.classList.add(`paginator-${this.uniqueId}`);
      }
    }
  }

  // Método para registrar este componente y evitar conflictos
  private registerComponent(): void {
    // Agregar atributos de aislamiento al elemento raíz
    const rootElement = this.elementRef.nativeElement;
    rootElement.setAttribute('data-tabla-component', this.uniqueId);
    rootElement.setAttribute('data-isolated', 'true');

    // Agregar clase CSS específica para este componente
    rootElement.classList.add(`tabla-${this.uniqueId}`);

    // Asegurar que el componente esté aislado
    rootElement.style.isolation = 'isolate';
  }

  configurePaginatorLabels() {
    this.paginatorIntl.itemsPerPageLabel = 'Elementos por página:';
    this.paginatorIntl.nextPageLabel = 'Siguiente página';
    this.paginatorIntl.previousPageLabel = 'Página anterior';
    this.paginatorIntl.firstPageLabel = 'Primera página';
    this.paginatorIntl.lastPageLabel = 'Última página';
    this.paginatorIntl.getRangeLabel = () => {
      const startIndex = this.tableParams.from || 0;
      const endIndex = this.tableParams.to || 0;
      return `${startIndex} - ${endIndex} de ${this.tableParams.totalElements}`;
    };
    this.paginatorIntl.changes.next();
  }

  ngOnInit(): void {
    // Registrar el componente para aislamiento
    this.registerComponent();

    this.dataSource.data = this.data;
    this.configurePaginatorLabels();
    this.displayedColumnNames = this.displayedColumns.map((col) => col.name);

    if (
      this.acciones.includes('eliminar') ||
      this.acciones.includes('editar')
    ) {
      this.acciones_button = true;
    }
    this.initializeFilters();
  }

  initializeFilters() {
    this.tableParams.filterOptions.forEach((option) => {
      this.selectedFilters[option.key] = '';
    });
  }

  applyFilters() {
    this.applyAllFilters();
    this.filterChanged.emit({
      column: this.activeColumn,
      value: this.selectedFilters[this.activeColumn],
    });
  }

  ngAfterViewInit() {
    // Inicialización del sort personalizado
    this.initializeCustomSort();
    // Aislar el paginador para evitar conflictos
    this.isolatePaginator();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.dataSource.data = this.data;
    }
    if (changes['displayedColumns']) {
      this.displayedColumnNames = this.displayedColumns.map((col) => col.name);
    }
    if (changes['tableParams']) {
      this.updatePaginator();
    }
  }

  updatePaginator() {
    if (this.paginator) {
      // Asegurarse de que los valores sean números válidos
      this.paginator.length = this.tableParams.totalElements || 0;
      this.paginator.pageIndex = Math.max(0, this.tableParams.pageIndex);
      this.paginator.pageSize = Math.max(1, this.tableParams.pageSize);

      // Forzar la actualización de la vista
      this.cdr.detectChanges();
    }
  }

  applyFilter(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    this.searchQuery = inputElement.value.trim();
  }

  onSearch(): void {
    this.onSearchQueryEvent();
  }

  onPageChange(event: any): void {
    // Validar que los valores sean correctos
    const pageIndex = Math.max(0, event.pageIndex);
    const pageSize = Math.max(1, event.pageSize);

    const updatedParams: TableSearchPaginated = {
      ...this.tableParams,
      page: pageIndex + 1,
      pageIndex: pageIndex,
      pageSize: pageSize,
      from: pageIndex * pageSize + 1,
      to: Math.min((pageIndex + 1) * pageSize, this.tableParams.totalElements),
      totalElements: this.tableParams.totalElements,
    };

    this.pageChange.emit(updatedParams);
  }

  onSelectRow(row: any, action: string): void {
    this.selectRow.emit({ row, action });
  }

  getColumnValue(row: any, columnName: string): any {
    const value = row[columnName];
    const column = this.displayedColumns.find((col) => col.name === columnName);

    // Si es una columna de tipo fecha, formatear la fecha
    if (column && column.type === 'date' && value) {
      return this.formatDate(value);
    }

    // Si es una columna de tipo moneda, formatear como dólares
    if (
      column &&
      column.type === 'currency' &&
      value !== null &&
      value !== undefined
    ) {
      return this.formatCurrency(value);
    }

    return value;
  }

  /**
* Formatea una fecha al formato dd/mm/yyyy
*/
private formatDate(dateValue: any): string {
try {
  if (typeof dateValue === 'string') {
    // Limpiar caracteres extra y espacios
    const cleanDate = dateValue.trim().split(' ')[0];

    // Si ya está en formato dd/mm/yyyy, solo validar y retornar
    if (cleanDate.match(/^\d{1,2}\/\d{1,2}\/\d{4}$/)) {
      const [day, month, year] = cleanDate.split('/').map(Number);

      // Validar que los valores sean razonables
      if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && year >= 1900 && year <= 2100) {
        // Solo formatear para asegurar que tenga 2 dígitos
        const formattedDate = `${day.toString().padStart(2, '0')}/${month.toString().padStart(2, '0')}/${year}`;
        return formattedDate;
      }
    }

    // Para fechas en formato ISO (YYYY-MM-DD)
    if (cleanDate.match(/^\d{4}-\d{2}-\d{2}/)) {
      const datePart = cleanDate.split(' ')[0]; // Remover timestamp si existe
      const [year, month, day] = datePart.split('-').map(Number);

      // Crear fecha usando UTC para evitar problemas de zona horaria
      const date = new Date(Date.UTC(year, month - 1, day));

      if (!isNaN(date.getTime())) {
        const formattedDate = `${date.getUTCDate().toString().padStart(2, '0')}/${(date.getUTCMonth() + 1).toString().padStart(2, '0')}/${date.getUTCFullYear()}`;
        return formattedDate;
      }
    }
  }

  // Si no es string o no coincide con ningún formato conocido
  return dateValue;

} catch (error) {
  console.error('Error al formatear fecha:', dateValue, error);
  return dateValue;
}
}

  /**
   * Formatea un valor numérico como moneda en formato de dólares
   */
  private formatCurrency(value: any): string {
    try {
      // Convertir el valor a número
      const numericValue =
        typeof value === 'string' ? parseFloat(value) : Number(value);

      // Verificar si es un número válido
      if (isNaN(numericValue)) {
        return value; // Retornar el valor original si no es un número válido
      }

      // Formatear como moneda en dólares con separadores de miles y 2 decimales
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(numericValue);
    } catch (error) {
      // Si hay algún error al formatear, retornar el valor original
      return value;
    }
  }

  /**
   * 2. Marca qué columna está "activa" al presionar el botón de filtro
   *    para que el menú se abra con las opciones de esa columna.
   */
  setActiveColumn(column: string): void {
    this.activeColumn = column;
  }

  /**
   * 3. Aplica el filtro seleccionado a una columna específica.
   */
  applyFilterForColumn(column: string, value: string | number): void {
    // Update the searchQuery with the new filter
    this.tableParams.searchQuery[column] = value.toString();
    // Track the active filter option
    this.activeFilterOptions[column] = value;

    // Trigger search with updated params
    this.onSearchQueryEvent();
  }

  /**
   * 4. Limpia el filtro de una columna.
   */
  clearFilter(column: string): void {
    // Remove the filter from searchQuery
    delete this.tableParams.searchQuery[column];
    // Remove the active filter option
    delete this.activeFilterOptions[column];

    // Trigger search with updated params
    this.onSearchQueryEvent();
  }

  onSearchQueryEvent(): void {
    // Reset to first page
    this.tableParams.page = 1;
    this.tableParams.pageIndex = 0;

    // Emit the updated tableParams to parent
    this.searchEvent.emit(this.tableParams);
  }

  isFilterActive(column: string, value: string | number): boolean {
    return this.activeFilterOptions[column] === value;
  }

  /**
   * 5. Recorre todos los filtros activos y filtra la data en base a ellos.
   */
  applyAllFilters(): void {
    this.dataSource.data = this.data.filter((row) =>
      Object.keys(this.selectedFilters).every(
        (column) =>
          this.selectedFilters[column] === '' ||
          row[column] === this.selectedFilters[column]
      )
    );
  }

  getColumnType(columnName: string): string {
    const column = this.displayedColumns.find((col) => col.name === columnName);
    return column ? column.type : 'string';
  }

  getColumnHeader(columnName: string): string {
    const column = this.displayedColumns.find((col) => col.name === columnName);
    return column?.header || '';
  }

  // Get minimum width based on column type
  getColumnMinWidth(type: string): string {
    const minWidths = {
      text: '200px',
      string: '150px',
      date: '120px',
      number: '80px',
      currency: '120px',
      action: '70px',
      download: '100px',
    };
    return minWidths[type] || '100px';
  }

  getFilterOptions(column: string): FilterOption[] {
    const filterColumn = this.tableParams.filterOptions.find(
      (option) => option.key === column
    );
    return filterColumn ? filterColumn.options : [];
  }

  isColumnFilterable(column: string): boolean {
    return this.tableParams.filterOptions.some(
      (option) => option.key === column
    );
  }

  shouldShowTooltip(column: ColumnDefinition): boolean {
    let resp: boolean = false;
    if (column.width) {
      resp = true;
    }
    return resp;
  }

  getColumnStyle(column: ColumnDefinition): { [key: string]: string } {
    const styles: { [key: string]: string } = {};

    if (column.width) {
      styles['width'] = column.width;
      styles['max-width'] = column.width;
      styles['overflow'] = 'hidden';
      styles['text-overflow'] = 'ellipsis';
      styles['white-space'] = 'nowrap';
    } else {
      styles['width'] = 'auto';
    }

    // Alinear a la derecha las columnas de tipo moneda
    if (column.type === 'currency') {
      styles['text-align'] = 'right';
    }
    // Alinear al centro los iconos de botones de accion
    if (column.type === 'action' || column.type === 'date' || column.type === 'state') {
      styles['text-align'] = 'center';
    }
    // Alinear al centro los iconos de botones de accion
    if (column.type === 'string') {
      styles['text-align'] = 'left';
    }
    // Alinear al centro los iconos de botones de accion
    if (column.type === 'text') {
      styles['text-align'] = 'justify';
    }

    return styles;
  }

  getHeaderStyle(column: ColumnDefinition): { [key: string]: string } {
    const styles: { [key: string]: string } = {};

    // Ocultar el sort para columnas que no están en sorterableColumns
    if (!this.sorterableColumns.includes(column.name)) {
      styles['cursor'] = 'default';
    }

    return styles;
  }

  // Métodos para el sort personalizado
  initializeCustomSort(): void {
    // Asegurar que ningún sort esté activo al inicializar
    this.tableParams.sortBy = '';
    this.tableParams.sortDirection = '';
  }

  onCustomSort(columnName: string): void {
    if (!this.sorterableColumns.includes(columnName)) {
      return;
    }

    // Lógica del sort cíclico: sin sort -> asc -> desc -> sin sort
    if (this.tableParams.sortBy === columnName) {
      if (this.tableParams.sortDirection === 'asc') {
        this.tableParams.sortDirection = 'desc';
      } else if (this.tableParams.sortDirection === 'desc') {
        // Remover el sort
        this.tableParams.sortBy = '';
        this.tableParams.sortDirection = '';
      }
    } else {
      // Nueva columna, empezar con asc
      this.tableParams.sortBy = columnName;
      this.tableParams.sortDirection = 'asc';
    }

    // Resetear a la primera página
    this.tableParams.page = 1;
    this.tableParams.pageIndex = 0;

    // Emitir el evento
    this.sortChanged.emit(this.tableParams);
  }

  isSortActive(columnName: string, direction: 'asc' | 'desc'): boolean {
    return this.tableParams.sortBy === columnName &&
           this.tableParams.sortDirection === direction;
  }

  isColumnSortable(columnName: string): boolean {
    return this.sorterableColumns.includes(columnName);
  }

  ngOnDestroy(): void {
    // Limpiar recursos y referencias
    if (this.paginator) {
      // Desconectar el paginador
      this.paginator.disabled = true;
    }

    // Limpiar el dataSource
    if (this.dataSource) {
      this.dataSource.disconnect();
    }

    // Limpiar suscripciones si las hay
    this.cdr.detach();
  }
}
