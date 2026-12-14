---
title: Upgrading a Rails app without stopping the team
not: The upgrade branch
description: One version at a time, on main, in small pull requests that ship like any other work.
principle: small-steps
---
Most Rails upgrades start the same way. Someone opens a branch called `rails-upgrade`, bumps the version and starts fixing what breaks. Main keeps moving. Every week the branch falls further behind and the conflicts grow, until a few months later it is quietly closed. The app stays on its old version, and the next attempt starts from further back.

The upgrade was never the problem. The branch was. Here is how to do it on main instead, one small pull request at a time.

## 1. Finish the version you are on

Before touching the Rails version, clean up the current one.

- Move to its latest patch release, as the [Rails upgrade guide](https://guides.rubyonrails.org/upgrading_ruby_on_rails.html#the-upgrade-process) advises: the upgrade starts from there.
- Fix every deprecation warning in the logs and the test output. Each one is a change a later version will force on you. Today it is a small, safe pull request.
- Once there are none left, make the test suite fail on new ones, so they stay at zero:

```ruby
# config/environments/test.rb
config.active_support.deprecation = :raise
```

- Check that the specs cover what people actually do: signing up, paying, the screens they use every day. Request and system specs run the whole stack, from routing to the rendered page, so they reach what an upgrade changes outside the models.

## 2. One version at a time

Go 7.1, 7.2, 8.0, 8.1, never two at once. Each minor version has its own section in the upgrade guide, its own deprecations and its own new defaults. Skipping one means fixing two sets of changes together, without knowing which one broke what.

Upgrade Ruby on its own too, first, as the guide recommends, never in the same step.

## 3. Boot both versions from main

This is the step that makes the branch unnecessary. Bundler can already run the same code on the current Rails and on the next one. Give the Gemfile a second name, and start its lockfile from the current one:

```sh
ln -s Gemfile Gemfile.next
cp Gemfile.lock Gemfile.next.lock
```

Then let it tell the two apart:

```ruby
# Gemfile
def next?
  File.basename(__FILE__) == "Gemfile.next"
end

if next?
  gem "rails", "~> 8.1.0"
else
  gem "rails", "~> 8.0.0"
end
```

Bundler reads the same file under either name, and keeps a lockfile for each: `Gemfile.lock` for the app as it runs today, `Gemfile.next.lock` for the next version.

Then install the next version. Its lockfile started as a copy, so every gem stays where it is, except Rails and the gems the new Rails needs:

```sh
BUNDLE_GEMFILE=Gemfile.next bundle install
```

Now run the specs on it. What fails is the work for the next steps:

```sh
BUNDLE_GEMFILE=Gemfile.next bundle exec rspec
```

Commit the link and both lockfiles, even with failing specs. The app still runs on `Gemfile.lock`, so nothing changes for anyone else. Every later gem change goes into both lockfiles, so the two stay in step.

Add the next version to CI as a second job, allowed to fail. Nobody is blocked by it, and everyone can see how far there is to go.

In December 2026, this is how GitLab was moving from Rails 8.0 to 8.1: its [Gemfile](https://gitlab.com/gitlab-org/gitlab/-/blob/30dae80fc6bc9b0adcfbc578b0e5f89d64c0ff4b/Gemfile#L3) had the same `next?` method, with `Gemfile.next` as a link to it.
{: .aside}

The [next_rails](https://github.com/fastruby/next_rails) gem sets up the same thing, with a `next` command and a compatibility report on top, if you want them.
{: .aside}

## 4. Gems before Rails

Most of the pain in an upgrade comes from gems, not from Rails. That first install shows the first ones: when a gem declares it does not support the next Rails, Bundler refuses to resolve and names it. Gems that break without declaring a limit install fine, and fail when the specs run instead, sometimes before the first one, when the app cannot even load.

For each gem that fails, first check that the app still uses it: removing a gem is the easiest upgrade. Otherwise update or replace it, still on the Rails you have, one pull request each.

## 5. Fix forward, in small pull requests

Each failure on the next version now becomes a small pull request that works on both: a renamed setting, a changed method, a spec that relied on old behaviour. When the two versions really need different code, branch on the version for now, and remove it after the switch:

```ruby
if Rails.gem_version >= Gem::Version.new("8.1")
```

Each pull request is reviewed and deployed like any other. The upgrade is just more small work in the queue.

When the second CI job from step 3 turns green, make it required to merge, so nothing breaks it again.

## 6. Switch, then turn on the new defaults one by one

Switching is now a small pull request: the Gemfile asks for the next version under both names, and `Gemfile.next.lock` becomes `Gemfile.lock`. Leave `config.load_defaults` on the old version, so nothing behaves differently on the day you switch.

If something goes wrong in production, revert that pull request. The old Gemfile and lockfile come back, and the app is on the version it ran the day before. Keep the version checks from step 5 until the switch has held, so the code still runs on both.

Then run `bin/rails app:update`. Among other things, it adds `config/initializers/new_framework_defaults_8_1.rb`{: .path}, with each new default commented out. Uncomment them one at a time, one pull request and one deploy each. If something changes, you know which setting did it. When they are all on, set `config.load_defaults 8.1` and delete the file.

If there is a newer version, go back to step 1. At step 3, point the `next?` branch at it, copy the lockfile again, and make the second CI job optional again.

If you are on the latest, you are done: remove `Gemfile.next`, `Gemfile.next.lock`, the `next?` method, and the second CI job with its required check.

## In short

- Finish the current version first: latest patch, zero deprecations.
- One minor version at a time, gems before Rails.
- Boot both versions from main, and fix forward in small pull requests.
- Switch in one pull request you can revert, then turn on the new defaults one at a time.
