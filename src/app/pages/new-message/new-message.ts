import {
  Component,
  computed,
  effect,
  inject,
  OnInit,
  untracked,
} from "@angular/core";
import {
  AbstractControl,
  AsyncValidatorFn,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from "@angular/forms";
import { provideMomentDateAdapter } from "@angular/material-moment-adapter";
import { MatAutocompleteModule } from "@angular/material/autocomplete";
import { MatButtonModule } from "@angular/material/button";
import { MatButtonToggleModule } from "@angular/material/button-toggle";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MAT_DATE_FORMATS, MatOptionModule } from "@angular/material/core";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatDividerModule } from "@angular/material/divider";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatMenuModule } from "@angular/material/menu";
import { MatSelectModule } from "@angular/material/select";
import { MatSlideToggleModule } from "@angular/material/slide-toggle";
import moment from "moment";
import { LONG_DATE_FORMAT } from "../../constants";
import { UserService } from "../../services/user.service";
import { MessageBankStore } from "../../store/message-bank.store";
import { MessageType } from "../../models/message";
import { DateService } from "../../services/date.service";
import {
  catchError,
  filter,
  map,
  Observable,
  of,
  switchMap,
  timer,
} from "rxjs";
import { MessageBankService } from "../../services/message-bank.service";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { Router } from "@angular/router";
import { takeUntilDestroyed, toObservable } from "@angular/core/rxjs-interop";
import { MessageDetailsForm } from "../../components/message-details-form/message-details-form";

@Component({
  selector: "app-new-message",
  imports: [
    MatMenuModule,
    MatButtonModule,
    MatAutocompleteModule,
    MatOptionModule,
    MatInputModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatSlideToggleModule,
    MatSelectModule,
    MatDividerModule,
    MatIconModule,
    ReactiveFormsModule,
    MatCheckboxModule,
    MatButtonToggleModule,
    MatProgressSpinnerModule,
    MessageDetailsForm,
  ],
  providers: [
    UserService,
    DateService,
    provideMomentDateAdapter(),
    { provide: MAT_DATE_FORMATS, useValue: LONG_DATE_FORMAT },
  ],
  templateUrl: "./new-message.html",
  styleUrl: "./new-message.scss",
})
export class NewMessagePage {}
