import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VipCustomers } from './vip-customers';

describe('VipCustomers', () => {
  let component: VipCustomers;
  let fixture: ComponentFixture<VipCustomers>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VipCustomers]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VipCustomers);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
