import { TestBed } from '@angular/core/testing';

import { PesnotService } from './pesnot.service';

describe('PesnotService', () => {
  let service: PesnotService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PesnotService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
