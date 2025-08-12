import { NativeDateAdapter } from '@angular/material/core';

export class AppDateAdapter extends NativeDateAdapter {
    override format(date: Date, _displayFormat: Object): string {
        if (!date) return '';
        const day = this._pad(date.getDate());
        const month = this._pad(date.getMonth() + 1);
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }

    private _pad(value: number): string {
        return value.toString().padStart(2, '0');
    }

    override parse(value: any): Date | null {
        if (typeof value === 'string' && value.length === 10) {
            const parts = value.split('/');
            const day = +parts[0];
            const month = +parts[1] - 1;
            const year = +parts[2];
            return new Date(year, month, day);
        }
        return super.parse(value);
    }
}
