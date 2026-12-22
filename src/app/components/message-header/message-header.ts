import { Component, inject, input } from "@angular/core";
import { Message } from "../../models/message";
import { MatCardModule } from "@angular/material/card";
import { DateService } from "../../services/date.service";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { DurationService } from "../../services/duration.service";
import { Store } from "@ngrx/store";
import { PlayerActions } from "../../store/actions/player.actions";
import { RouterLink } from "@angular/router";

@Component({
  selector: "app-message-header",
  imports: [MatCardModule, MatButtonModule, MatIconModule, RouterLink],
  providers: [DateService, DurationService],
  templateUrl: "./message-header.html",
  styleUrl: "./message-header.scss",
})
export class MessageHeader {
  private legacyStore: Store<any> = inject(Store<any>);
  dateService = inject(DateService);
  durationService = inject(DurationService);
  message = input.required<Message>();

  play(element) {
    this.legacyStore.dispatch(
      new PlayerActions.RequestPlayMessage({ msg: element }),
    );
  }
}
