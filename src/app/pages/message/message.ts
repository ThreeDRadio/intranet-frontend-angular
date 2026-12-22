import { Component, computed, inject, input, OnInit } from "@angular/core";
import { MessageBankStore } from "../../store/message-bank.store";

@Component({
  imports: [],
  selector: "app-message-page",
  styleUrl: "./message.scss",
  templateUrl: "./message.html",
})
export class MessagePage implements OnInit {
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
