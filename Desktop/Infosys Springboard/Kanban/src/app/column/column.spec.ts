import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ColumnComponent } from './column';
import { CardComponent } from '../card/card';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';

describe('ColumnComponent', () => {
  let component: ColumnComponent;
  let fixture: ComponentFixture<ColumnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ColumnComponent, CardComponent, CommonModule, DragDropModule]
    }).compileComponents();

    fixture = TestBed.createComponent(ColumnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create ColumnComponent', () => {
    expect(component).toBeTruthy();
  });
});
