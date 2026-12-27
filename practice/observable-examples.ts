// observable-examples.ts — sources and subject relatives.
// Ask of each: does it complete? If not, who unsubscribes?
import { DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AsyncSubject, from, fromEvent, interval, of,
  ReplaySubject, Subject,
} from 'rxjs';

export const oneTerm$ = of('dune'); // one value, completes
export const terms$ = from(['dune', 'hobbit']); // item by item

export class TickExample {
  private readonly destroyRef = inject(DestroyRef);

  start(onTick: (tick: number) => void): void {
    interval(1000) // 0, 1, 2, ... never completes on its own
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(onTick);
  }

  watchInput(
    input: HTMLInputElement,
    onTerm: (term: string) => void,
  ): void {
    fromEvent(input, 'input')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => onTerm(input.value));
  }
}

// Plain Subject: late subscriber waits for the next value.
export const plainTerm = new Subject<string>();

// ReplaySubject(2): late subscriber replays the last two.
export const replayTerm = new ReplaySubject<string>(2);

// AsyncSubject: only the final value, only on complete.
export const asyncTerm = new AsyncSubject<string>();
