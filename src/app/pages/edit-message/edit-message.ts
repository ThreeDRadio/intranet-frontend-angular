import { Component, computed, inject, input, OnInit } from "@angular/core";
import { MessageBankStore } from "../../store/message-bank.store";

@Component({
  imports: [],
  selector: "app-edit-message",
  styleUrl: "./edit-message.scss",
  templateUrl: "./edit-message.html",
})
export class EditMessagePage implements OnInit {
  mbStore = inject(MessageBankStore);
  readonly code = input.required<string>();
  readonly msg = computed(() =>
    this.mbStore.messages().find((m) => m.code === this.code()),
  );

  ngOnInit() {
    if (!this.mbStore.hasMessage(this.code())) {
      this.mbStore.fetchMessage(this.code());
    }
  }
}
