import { Component, input } from "@angular/core";

@Component({
  imports: [],
  selector: "app-message-page",
  styleUrl: "./message.scss",
  templateUrl: "./message.html",
})
export class MessagePage {
  readonly code = input.required<string>();
}
