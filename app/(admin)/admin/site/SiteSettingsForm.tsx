"use client";

import * as React from "react";
import { FormShell } from "@/components/admin";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Textarea,
} from "@/components/ui";
import { saveSiteSettingsAction } from "./actions";

export interface SiteSettingsFormInitialData {
  clanName: string;
  slogan: string;
  motto: string;
  foundedYear: number;
  heroIntro: string;
  aboutSummary: string;
  socialInstagram: string;
  socialTiktok: string;
  socialYoutube: string;
  socialWhatsapp: string;
  socialDiscord: string;
  aboutOrigin: string;
  aboutPurpose: string;
  aboutMission: string;
  aboutVision: string;
  aboutPhilosophy: string;
  aboutCulture: string;
  aboutStructure: string;
  aboutDifferentiators: string;
  requirements: string;
  expectations: string;
  eligibilityChecklist: string;
  overrideActiveMembers: string;
  overrideTotalAchievements: string;
  overrideTournamentsEntered: string;
  overrideWins: string;
  overrideMatchesPlayed: string;
  overrideWinRate: string;
}

export function SiteSettingsForm({
  initial,
}: {
  initial: SiteSettingsFormInitialData;
}) {
  const [dirty, setDirty] = React.useState(false);

  return (
    <FormShell
      action={saveSiteSettingsAction}
      submitLabel="Save site settings"
      dirty={dirty}
    >
      {(state) => (
        <div className="space-y-6" onChange={() => setDirty(true)}>
          <Card>
            <CardHeader>
              <CardTitle>Clan Identity & Hero</CardTitle>
              <CardDescription>
                Core branding, slogan, motto, and homepage summary.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Input
                name="clanName"
                label="Clan name"
                defaultValue={initial.clanName}
                error={state.fieldErrors.clanName?.[0]}
                required
              />
              <Input
                name="foundedYear"
                label="Founded year"
                type="number"
                min={2000}
                max={2035}
                defaultValue={String(initial.foundedYear)}
                error={state.fieldErrors.foundedYear?.[0]}
                required
              />
              <Input
                name="slogan"
                label="Slogan"
                defaultValue={initial.slogan}
                error={state.fieldErrors.slogan?.[0]}
              />
              <Input
                name="motto"
                label="Motto"
                defaultValue={initial.motto}
                error={state.fieldErrors.motto?.[0]}
              />
              <div className="sm:col-span-2">
                <Textarea
                  name="heroIntro"
                  label="Hero intro"
                  defaultValue={initial.heroIntro}
                  error={state.fieldErrors.heroIntro?.[0]}
                  rows={2}
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <Textarea
                  name="aboutSummary"
                  label="Homepage about summary"
                  defaultValue={initial.aboutSummary}
                  error={state.fieldErrors.aboutSummary?.[0]}
                  rows={3}
                  required
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Social Links</CardTitle>
              <CardDescription>
                Displayed in the footer and community links.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Input
                name="socialInstagram"
                label="Instagram"
                defaultValue={initial.socialInstagram}
                error={state.fieldErrors.socialInstagram?.[0]}
              />
              <Input
                name="socialTiktok"
                label="TikTok"
                defaultValue={initial.socialTiktok}
                error={state.fieldErrors.socialTiktok?.[0]}
              />
              <Input
                name="socialYoutube"
                label="YouTube"
                defaultValue={initial.socialYoutube}
                error={state.fieldErrors.socialYoutube?.[0]}
              />
              <Input
                name="socialWhatsapp"
                label="WhatsApp"
                defaultValue={initial.socialWhatsapp}
                error={state.fieldErrors.socialWhatsapp?.[0]}
              />
              <Input
                name="socialDiscord"
                label="Discord"
                defaultValue={initial.socialDiscord}
                error={state.fieldErrors.socialDiscord?.[0]}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>About Page Content</CardTitle>
              <CardDescription>
                Narrative sections shown on /about.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Textarea
                name="aboutOrigin"
                label="Origin"
                defaultValue={initial.aboutOrigin}
                rows={3}
              />
              <Textarea
                name="aboutPurpose"
                label="Purpose"
                defaultValue={initial.aboutPurpose}
                rows={3}
              />
              <Textarea
                name="aboutMission"
                label="Mission"
                defaultValue={initial.aboutMission}
                rows={3}
              />
              <Textarea
                name="aboutVision"
                label="Vision"
                defaultValue={initial.aboutVision}
                rows={3}
              />
              <Textarea
                name="aboutPhilosophy"
                label="Competitive philosophy"
                defaultValue={initial.aboutPhilosophy}
                rows={3}
              />
              <Textarea
                name="aboutCulture"
                label="Culture"
                defaultValue={initial.aboutCulture}
                rows={3}
              />
              <div className="sm:col-span-2">
                <Textarea
                  name="aboutStructure"
                  label="Organization structure description"
                  defaultValue={initial.aboutStructure}
                  rows={2}
                />
              </div>
              <div className="sm:col-span-2">
                <Textarea
                  name="aboutDifferentiators"
                  label="What makes us different (one item per line)"
                  defaultValue={initial.aboutDifferentiators}
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recruitment Requirements</CardTitle>
              <CardDescription>
                Lists shown on /recruit (one item per line).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                name="requirements"
                label="Requirements (one per line)"
                defaultValue={initial.requirements}
                rows={4}
              />
              <Textarea
                name="expectations"
                label="Expectations (one per line)"
                defaultValue={initial.expectations}
                rows={4}
              />
              <Textarea
                name="eligibilityChecklist"
                label="Eligibility checklist (one per line)"
                defaultValue={initial.eligibilityChecklist}
                rows={4}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Stats Overrides</CardTitle>
              <CardDescription>
                Optional manual overrides for the homepage stats strip. Leave
                blank to use live database counts.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              <Input
                name="overrideActiveMembers"
                label="Active members"
                type="number"
                min={0}
                defaultValue={initial.overrideActiveMembers}
                error={state.fieldErrors.overrideActiveMembers?.[0]}
              />
              <Input
                name="overrideTotalAchievements"
                label="Total achievements"
                type="number"
                min={0}
                defaultValue={initial.overrideTotalAchievements}
                error={state.fieldErrors.overrideTotalAchievements?.[0]}
              />
              <Input
                name="overrideTournamentsEntered"
                label="Tournaments entered"
                type="number"
                min={0}
                defaultValue={initial.overrideTournamentsEntered}
                error={state.fieldErrors.overrideTournamentsEntered?.[0]}
              />
              <Input
                name="overrideWins"
                label="Match wins"
                type="number"
                min={0}
                defaultValue={initial.overrideWins}
                error={state.fieldErrors.overrideWins?.[0]}
              />
              <Input
                name="overrideMatchesPlayed"
                label="Matches played"
                type="number"
                min={0}
                defaultValue={initial.overrideMatchesPlayed}
                error={state.fieldErrors.overrideMatchesPlayed?.[0]}
              />
              <Input
                name="overrideWinRate"
                label="Win rate (%)"
                type="number"
                step="0.1"
                min={0}
                max={100}
                defaultValue={initial.overrideWinRate}
                error={state.fieldErrors.overrideWinRate?.[0]}
              />
            </CardContent>
          </Card>
        </div>
      )}
    </FormShell>
  );
}
