import { Component, computed, Directive, inject, input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CenteredContentContainer, CenteredContent } from "../../shared/centered-content/centered-content";
import { BasePage } from "../../base-page/base-page";
import { RouterOutlet, RouterLinkWithHref, Router } from '@angular/router';
import { Household } from '@api-client';
import { HlmH2, HlmLead } from "@spartan-ng/helm/typography";
import { HlmButton } from "@spartan-ng/helm/button";
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronRightCircle, lucideMoreVertical, lucideSettings, lucideSun, lucideMoon, lucideMonitor } from '@ng-icons/lucide';
import { HlmIcon } from "@spartan-ng/helm/icon";
import { HlmSheetImports } from '@spartan-ng/helm/sheet';
import { HlmItem, HlmItemImports } from "@spartan-ng/helm/item";
import { HlmToggleGroupImports } from '@spartan-ng/helm/toggle-group';
import { HlmFieldLabel } from '@spartan-ng/helm/field';
import { DatePipe } from '@angular/common';
import { ThemeService } from '../../theme/theme';

@Directive({
  selector: 'div[appNavGroupContainer]',
  host: {
    class: 'flex flex-col gap-2 px-2'
  }
})
export class NavGroupContainer {}

@Component({
  selector: 'app-household-page',
  imports: [CenteredContentContainer, CenteredContent, BasePage, RouterOutlet, HlmH2, HlmButton, HlmIcon, NgIcon, HlmSheetImports, HlmItemImports, RouterLinkWithHref, HlmLead, NavGroupContainer, DatePipe, HlmToggleGroupImports, HlmFieldLabel],
  templateUrl: './household-page.html',
  styleUrl: './household-page.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    provideIcons({
      settings: lucideSettings,
      more: lucideMoreVertical,
      goto: lucideChevronRightCircle,
      sun: lucideSun,
      moon: lucideMoon,
      monitor: lucideMonitor,
    })
  ]
})
export class HouseholdPage implements OnInit {

  private readonly router = inject(Router);
  private readonly themeService = inject(ThemeService);

  readonly householdId = input.required<string>();
  readonly household = input.required<Household>();

  protected readonly themePreference = this.themeService.themePreference;

  protected readonly householdName = computed(() => this.household().name);
  protected readonly recentWindows = computed(() => this.household().recentWindows ?? []);
  protected readonly currentWindowId = computed(() => this.household().currentWindow.guid);

  protected readonly householdViewRoute = computed(() => ([ '/households', this.householdId() ]));

  ngOnInit(): void {
    this.router.navigate([ ...this.householdViewRoute(), 'window', this.currentWindowId()]);
  }

  protected setThemePreference(preference: unknown) {
    if (preference === 'light' || preference === 'dark' || preference === 'system') {
      this.themeService.setTheme(preference);
    }
  }
}
