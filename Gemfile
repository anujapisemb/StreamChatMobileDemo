source 'https://rubygems.org'

gem 'fastlane'
gem 'cocoapods'

# fastlane plugins (see fastlane/Pluginfile) — without this the Android lane's
# `firebase_app_distribution` action is not registered and the lane fails with
# "Could not find action".
plugins_path = File.join(File.dirname(__FILE__), 'fastlane', 'Pluginfile')
eval_gemfile(plugins_path) if File.exist?(plugins_path)
