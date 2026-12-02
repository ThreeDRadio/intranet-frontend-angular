import { Component } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { MatCardModule } from "@angular/material/card";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatIconModule } from "@angular/material/icon";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDividerModule } from "@angular/material/divider";
import { MatButtonToggleModule } from "@angular/material/button-toggle";
import { DurationService } from "../../services/duration.service";
import { MatTooltipModule } from "@angular/material/tooltip";

@Component({
  selector: "app-playlist-entry-list-header",
  imports: [
    MatCardModule,
    MatCheckboxModule,
    ReactiveFormsModule,
    MatButtonToggleModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatTooltipModule,
  ],
  providers: [DurationService],
  templateUrl: "./playlist-entry-list-header.component.html",
  styleUrl: "./playlist-entry-list-header.component.scss",
})
export class PlaylistEntryListHeaderComponent {}
