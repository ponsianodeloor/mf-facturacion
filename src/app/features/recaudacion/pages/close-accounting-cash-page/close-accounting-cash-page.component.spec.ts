import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CloseAccountingCashPageComponent } from './close-accounting-cash-page.component';

describe('CloseAccountingCashPageComponent', () => {
  let component: CloseAccountingCashPageComponent;
  let fixture: ComponentFixture<CloseAccountingCashPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CloseAccountingCashPageComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CloseAccountingCashPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
