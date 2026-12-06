# Kubernetes

Kubernetes is something I am **learning**. I have not run it in production.

## What I am studying

- **Container orchestration**: scheduling, restarting and scaling containers across machines
- **Pods**: the smallest deployable unit, one or more containers sharing a network
- **Deployments**: declare how many replicas should run and how updates roll out
- **Services**: a stable address in front of a changing set of pods
- **Namespaces**: separate groups of resources inside one cluster
- **YAML manifests**: describing the desired state

## Illustrative manifest

This is a learning example, not a deployed configuration.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: demo-app
spec:
  replicas: 2
  selector:
    matchLabels:
      app: demo-app
  template:
    metadata:
      labels:
        app: demo-app
    spec:
      containers:
        - name: demo-app
          image: demo-app:1.0
          ports:
            - containerPort: 8080
```

## How Kubernetes manages containers

You describe the desired state; Kubernetes continuously compares it with the actual state and corrects any difference, for example by starting a new pod when one crashes.
