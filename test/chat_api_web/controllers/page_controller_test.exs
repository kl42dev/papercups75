defmodule ChatApiWeb.PageControllerTest do
  # Not async: these tests unset env vars that other (async) tests set.
  use ChatApiWeb.ConnCase, async: false

  alias ChatApi.InstanceSettings

  # Settings that identify an account, app or host. They must never fall back
  # to somebody else's (e.g. the original Papercups company's) values.
  @settings_without_default [
    "REACT_APP_POSTHOG_TOKEN",
    "REACT_APP_URL",
    "REACT_APP_SLACK_CLIENT_ID",
    "REACT_APP_HUBSPOT_CLIENT_ID",
    "REACT_APP_INTERCOM_CLIENT_ID",
    "REACT_APP_GITHUB_APP_NAME",
    "REACT_APP_ADMIN_ACCOUNT_ID",
    "REACT_APP_ADMIN_INBOX_ID"
  ]

  # window.__ENV__ is injected as compact JSON, so an override must show up as
  # an exact `"KEY":"value"` pair in the rendered HTML.

  test "GET / renders the app shell with window.__ENV__ injected", %{conn: conn} do
    body = conn |> get("/") |> html_response(200)

    assert body =~ "window.__ENV__"
    refute body =~ "__SERVER_ENV_DATA__"
  end

  test "GET / reflects a DB override in window.__ENV__", %{conn: conn} do
    {:ok, _} = InstanceSettings.set("REACT_APP_GITHUB_APP_NAME", "papercups-fork-test")

    body = conn |> get("/") |> html_response(200)

    assert body =~ ~s("REACT_APP_GITHUB_APP_NAME":"papercups-fork-test")
  end

  test "GET / maps the USER_INVITATION_EMAIL_ENABLED override into the REACT_APP_ key",
       %{conn: conn} do
    {:ok, _} = InstanceSettings.set("USER_INVITATION_EMAIL_ENABLED", true)

    body = conn |> get("/") |> html_response(200)

    assert body =~ ~s("REACT_APP_USER_INVITATION_EMAIL_ENABLED":"true")
  end

  test "GET / injects null when neither DB nor env provides a value", %{conn: conn} do
    Enum.each(@settings_without_default, &delete_env/1)

    env = conn |> get("/") |> html_response(200) |> server_env()

    assert Map.take(env, @settings_without_default) ==
             Map.new(@settings_without_default, &{&1, nil})
  end

  test "GET / injects every configured value", %{conn: conn} do
    configured = Map.new(@settings_without_default, &{&1, "configured-" <> &1})
    :ok = InstanceSettings.update_settings(configured)

    env = conn |> get("/") |> html_response(200) |> server_env()

    assert Map.take(env, @settings_without_default) == configured
  end

  test "catch-all routes render the same app shell with overrides", %{conn: conn} do
    {:ok, _} = InstanceSettings.set("REACT_APP_GITHUB_APP_NAME", "papercups-fork-test")

    body = conn |> get("/conversations/all") |> html_response(200)

    assert body =~ ~s("REACT_APP_GITHUB_APP_NAME":"papercups-fork-test")
  end

  defp server_env(body) do
    [_, json] = Regex.run(~r/window\.__ENV__ = (\{.*?\});/, body)

    Jason.decode!(json)
  end

  defp delete_env(key) do
    original = System.get_env(key)
    System.delete_env(key)
    on_exit(fn -> if original, do: System.put_env(key, original) end)
  end
end
