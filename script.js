// SynthexAI - Neural Network Animation and Interactive Features

class NeuralNetworkAnimation {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.nodes = [];
        this.connections = [];
        this.animationId = null;
        this.mouseX = 0;
        this.mouseY = 0;
        
        this.init();
        this.createNeuralNetwork();
        this.animate();
        this.addEventListeners();
    }

    init() {
        const canvas = document.getElementById('neural-network-canvas');
        
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);
        
        // Camera setup
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.z = 50;
        
        // Renderer setup
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true, 
            alpha: true,
            canvas: canvas
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        
        // Add fog for depth
        this.scene.fog = new THREE.Fog(0x000000, 30, 100);
    }

    createNeuralNetwork() {
        // Create nodes (neurons)
        const nodeGeometry = new THREE.SphereGeometry(0.3, 16, 16);
        const nodeMaterial = new THREE.MeshBasicMaterial({ 
            color: 0xE0F7FA,
            transparent: true,
            opacity: 0.8
        });

        // Create multiple layers of nodes
        const layers = [8, 12, 16, 12, 8];
        const layerSpacing = 8;
        let nodeIndex = 0;

        layers.forEach((nodeCount, layerIndex) => {
            const layerZ = (layerIndex - layers.length / 2) * layerSpacing;
            
            for (let i = 0; i < nodeCount; i++) {
                const node = new THREE.Mesh(nodeGeometry, nodeMaterial.clone());
                
                // Position nodes in a grid pattern
                const angle = (i / nodeCount) * Math.PI * 2;
                const radius = Math.max(3, nodeCount * 0.5);
                
                node.position.x = Math.cos(angle) * radius;
                node.position.y = Math.sin(angle) * radius;
                node.position.z = layerZ;
                
                // Add some randomness
                node.position.x += (Math.random() - 0.5) * 2;
                node.position.y += (Math.random() - 0.5) * 2;
                
                // Store original position for animation
                node.userData = {
                    originalX: node.position.x,
                    originalY: node.position.y,
                    originalZ: node.position.z,
                    speed: Math.random() * 0.02 + 0.01,
                    phase: Math.random() * Math.PI * 2
                };
                
                this.scene.add(node);
                this.nodes.push(node);
                nodeIndex++;
            }
        });

        // Create connections between layers
        this.createConnections();
        
        // Add some floating particles
        this.createParticles();
    }

    createConnections() {
        const connectionGeometry = new THREE.BufferGeometry();
        const connectionMaterial = new THREE.LineBasicMaterial({ 
            color: 0xFF00FF,
            transparent: true,
            opacity: 0.3
        });

        // Connect nodes between adjacent layers
        for (let i = 0; i < this.nodes.length - 1; i++) {
            const node1 = this.nodes[i];
            const node2 = this.nodes[i + 1];
            
            // Only connect if nodes are in adjacent layers
            if (Math.abs(node1.position.z - node2.position.z) < 10) {
                const points = [
                    new THREE.Vector3(node1.position.x, node1.position.y, node1.position.z),
                    new THREE.Vector3(node2.position.x, node2.position.y, node2.position.z)
                ];
                
                const line = new THREE.Line(
                    new THREE.BufferGeometry().setFromPoints(points),
                    connectionMaterial.clone()
                );
                
                this.scene.add(line);
                this.connections.push(line);
            }
        }
    }

    createParticles() {
        const particleCount = 100;
        const particleGeometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 100;
            positions[i + 1] = (Math.random() - 0.5) * 100;
            positions[i + 2] = (Math.random() - 0.5) * 100;
        }
        
        particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const particleMaterial = new THREE.PointsMaterial({
            color: 0xFF00FF,
            size: 0.5,
            transparent: true,
            opacity: 0.6
        });
        
        const particles = new THREE.Points(particleGeometry, particleMaterial);
        this.scene.add(particles);
        this.particles = particles;
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        
        // Animate nodes
        this.nodes.forEach((node, index) => {
            const time = Date.now() * 0.001;
            const userData = node.userData;
            
            // Floating animation
            node.position.y = userData.originalY + Math.sin(time * userData.speed + userData.phase) * 0.5;
            node.position.x = userData.originalX + Math.cos(time * userData.speed + userData.phase) * 0.3;
            
            // Mouse interaction
            const mouseInfluence = 0.1;
            const dx = this.mouseX - node.position.x;
            const dy = this.mouseY - node.position.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 20) {
                const force = (20 - distance) / 20;
                node.position.x += dx * force * mouseInfluence;
                node.position.y += dy * force * mouseInfluence;
            }
            
            // Pulsing effect
            const scale = 1 + Math.sin(time * 2 + index * 0.5) * 0.1;
            node.scale.setScalar(scale);
            
            // Color pulsing
            const hue = (time * 0.1 + index * 0.1) % 1;
            node.material.color.setHSL(hue, 0.8, 0.6);
        });
        
        // Animate connections
        this.connections.forEach((connection, index) => {
            const time = Date.now() * 0.001;
            connection.material.opacity = 0.2 + Math.sin(time + index * 0.5) * 0.1;
        });
        
        // Animate particles
        if (this.particles) {
            this.particles.rotation.y += 0.001;
            this.particles.rotation.x += 0.0005;
        }
        
        // Rotate camera slightly
        this.camera.position.x = Math.sin(Date.now() * 0.0005) * 5;
        this.camera.position.y = Math.cos(Date.now() * 0.0003) * 3;
        this.camera.lookAt(0, 0, 0);
        
        this.renderer.render(this.scene, this.camera);
    }

    addEventListeners() {
        // Mouse movement
        window.addEventListener('mousemove', (event) => {
            this.mouseX = (event.clientX / window.innerWidth) * 100 - 50;
            this.mouseY = -(event.clientY / window.innerHeight) * 100 + 50;
        });
        
        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        if (this.renderer) {
            this.renderer.dispose();
        }
    }
}

// Smooth scrolling for navigation links
function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Intersection Observer for fade-in animations
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
            }
        });
    }, observerOptions);

    // Observe all cards and sections
    document.querySelectorAll('.research-card, .model-card, .team-card, .career-card').forEach(el => {
        observer.observe(el);
    });
}

// Particle cursor effect
function initParticleCursor() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '9999';
    document.body.appendChild(canvas);

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const particleCount = 50;

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.life = 1;
            this.decay = Math.random() * 0.02 + 0.005;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.life -= this.decay;

            if (this.life <= 0) {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.life = 1;
            }
        }

        draw() {
            ctx.save();
            ctx.globalAlpha = this.life;
            ctx.fillStyle = '#FF00FF';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 1, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        
        requestAnimationFrame(animateParticles);
    }

    animateParticles();

    // Handle window resize
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// Typing effect for hero title
function initTypingEffect() {
    const titleElement = document.querySelector('.hero-title');
    if (!titleElement) return;

    const text = titleElement.textContent;
    titleElement.textContent = '';
    
    let i = 0;
    const typeWriter = () => {
        if (i < text.length) {
            titleElement.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, 100);
        }
    };

    // Start typing effect after a short delay
    setTimeout(typeWriter, 1000);
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize neural network animation
    const neuralNetwork = new NeuralNetworkAnimation();
    
    // Initialize other features
    initSmoothScrolling();
    initScrollAnimations();
    initParticleCursor();
    initTypingEffect();
    
    // Add loading animation
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 1s ease-in-out';
        document.body.style.opacity = '1';
    }, 100);
    
    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        neuralNetwork.destroy();
    });
});

// Add some interactive hover effects
document.addEventListener('DOMContentLoaded', () => {
    // Add hover effects to cards
    const cards = document.querySelectorAll('.research-card, .model-card, .team-card, .career-card');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Add click effects to buttons
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', (e) => {
            // Create ripple effect
            const ripple = document.createElement('span');
            const rect = button.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');
            
            button.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
});

// Add CSS for ripple effect
const style = document.createElement('style');
style.textContent = `
    .btn {
        position: relative;
        overflow: hidden;
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: scale(0);
        animation: ripple-animation 0.6s linear;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
