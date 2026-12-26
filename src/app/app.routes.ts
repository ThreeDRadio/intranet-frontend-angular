import { Route, RouterModule, Routes } from "@angular/router";
import { LoginPageComponent } from "./pages/login/login.component";

import { DashboardComponent } from "./pages/dashboard/dashboard.component";
import { MusicUploadComponent } from "./pages/music-upload/music-upload.component";
import { AuthenticatedGuard } from "./guards/authenticated.guard";
import { ReadyGuard } from "./guards/ready.guard";
import { HomePageComponent } from "./pages/home/home.component";
import { SearchComponent } from "./pages/search/search.component";
import { ReleasePageComponent } from "./pages/release/release.component";
import { NewReleasesPageComponent } from "./pages/new-releases/new-releases.component";
import { NgModule } from "@angular/core";
import { RecentPlaylistsPageComponent } from "./pages/recent-playlists/recent-playlists.component";
import { PlaylistPageComponent } from "./pages/playlist/playlist";
import { NewPlaylistPage } from "./pages/new-playlist/new-playlist";
import { PlaylistEditorPage } from "./pages/playlist-editor/playlist-editor";
import { ShowPlaylistsPage } from "./pages/show-playlists/show-playlists";
import { ViewMessagesPage } from "./pages/view-messages/view-messages";
import { NewMessagePage } from "./pages/new-message/new-message";
import { EditMessagePage } from "./pages/edit-message/edit-message";

export const ROUTES: Routes = [
  {
    path: "",
    component: DashboardComponent,
    canActivate: [ReadyGuard, AuthenticatedGuard],
    children: [
      { path: "", component: HomePageComponent },
      { path: "new-releases", component: NewReleasesPageComponent },
      { path: "upload", component: MusicUploadComponent },
      { path: "search", component: SearchComponent },
      { path: "releases/:id", component: ReleasePageComponent },
      { path: "playlists/view/:id", component: PlaylistPageComponent },
      { path: "playlists/recent", component: RecentPlaylistsPageComponent },
      { path: "playlists/new", component: NewPlaylistPage },
      { path: "playlists/edit/:id", component: PlaylistEditorPage },
      { path: "playlists/show/:id", component: ShowPlaylistsPage },
      { path: "messages", component: ViewMessagesPage },
      { path: "messages/new", component: NewMessagePage },
      { path: "messages/edit/:code", component: EditMessagePage },
    ],
  },
  {
    path: "login",
    component: LoginPageComponent,
    canActivate: [ReadyGuard],
  },
];

@NgModule({
  imports: [RouterModule.forRoot(ROUTES, {})],
  exports: [RouterModule],
})
export class AppRoutingModule {}
