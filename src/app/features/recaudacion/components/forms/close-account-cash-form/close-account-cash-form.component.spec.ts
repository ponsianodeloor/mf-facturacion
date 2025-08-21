import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CloseAccountCashFormComponent } from './close-account-cash-form.component';

describe('CloseAccountCashFormComponent', () => {
  let component: CloseAccountCashFormComponent;
  let fixture: ComponentFixture<CloseAccountCashFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CloseAccountCashFormComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CloseAccountCashFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
