```bash syntax
# ng generate <schematic> <path/name> [options]   (ng g = ng generate)
# the path is relative to src/app/ (or to the folder you're in)
ng generate component pages/user-list
ng g c pages/user-list                  # same thing, with aliases

# aliases: c component · s service · g guard · p pipe · d directive
#          r resolver · i interface · e enum · cl class · m module
#          app application · lib library
```

```bash options for every schematic
ng g c pages/home --dry-run       # -d: list the files, write nothing
ng g c pages/home --force         # overwrite files that already exist
ng g guard core/guards/auth --defaults          # no prompts, take the defaults
ng g guard core/guards/auth --interactive=false # no prompts at all
ng g c pages/home --project=admin # workspace with several apps
ng g c --help                     # every option of one schematic
```
